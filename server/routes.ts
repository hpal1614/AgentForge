import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { generateAgentResponse, generateGameData, AGENT_PERSONALITIES } from "./lib/groq-client";
import { GAME_TEMPLATES, generateGameCode } from "./lib/game-templates";
import { insertGameSchema, gameCreationRequestSchema } from "@shared/schema";
import { z } from "zod";

interface WebSocketClient extends WebSocket {
  gameId?: string;
  userId?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Game creation endpoint
  app.post("/api/games", async (req, res) => {
    try {
      const { gameIdea } = gameCreationRequestSchema.parse(req.body);
      
      // Generate game data using AI
      const gameData = await generateGameData(gameIdea);
      
      // Create game record
      const game = await storage.createGame({
        title: gameData.title || `Game from: ${gameIdea.substring(0, 30)}...`,
        description: gameIdea,
        gameData,
        qualityScore: gameData.qualityScore || 7,
        isPublic: true,
        userId: undefined,
      });

      res.json(game);
    } catch (error) {
      console.error("Error creating game:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          message: "Invalid input", 
          errors: error.errors.map(e => e.message) 
        });
      } else {
        res.status(500).json({ message: "Failed to create game" });
      }
    }
  });

  // Get games for gallery
  app.get("/api/games", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 20;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const games = await storage.getGames(limit, offset);
      res.json(games);
    } catch (error) {
      console.error("Error fetching games:", error);
      res.status(500).json({ message: "Failed to fetch games" });
    }
  });

  // Get specific game
  app.get("/api/games/:id", async (req, res) => {
    try {
      const game = await storage.getGame(req.params.id);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      res.json(game);
    } catch (error) {
      console.error("Error fetching game:", error);
      res.status(500).json({ message: "Failed to fetch game" });
    }
  });

  // Get agent personalities
  app.get("/api/agents", async (req, res) => {
    const agents = Object.values(AGENT_PERSONALITIES).map(agent => ({
      name: agent.name,
      role: agent.role,
      personality: agent.personality,
      expertise: agent.expertise,
      catchphrases: agent.catchphrases,
    }));
    res.json(agents);
  });

  // Get game templates
  app.get("/api/templates", async (req, res) => {
    const templates = Object.values(GAME_TEMPLATES).map(template => ({
      id: template.id,
      name: template.name,
      type: template.type,
      mechanics: template.mechanics,
    }));
    res.json(templates);
  });

  // Generate game code
  app.post("/api/games/:id/generate", async (req, res) => {
    try {
      const game = await storage.getGame(req.params.id);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }

      // Find appropriate template based on game data
      const templateId = req.body.templateId || 'pipeFlow';
      const template = GAME_TEMPLATES[templateId];
      
      if (!template) {
        return res.status(400).json({ message: "Invalid template" });
      }

      const gameCode = generateGameCode(template, game.description);
      res.json({ code: gameCode, template: template });
    } catch (error) {
      console.error("Error generating game code:", error);
      res.status(500).json({ message: "Failed to generate game code" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time agent communication
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocketClient) => {
    console.log('Client connected to WebSocket');

    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        switch (data.type) {
          case 'join_game':
            ws.gameId = data.gameId;
            ws.userId = data.userId;
            console.log(`Client joined game: ${data.gameId}`);
            break;

          case 'start_agent_discussion':
            console.log(`Starting agent discussion for game: ${ws.gameId}, idea: ${data.gameIdea}`);
            if (ws.gameId) {
              await startAgentDiscussion(ws.gameId, data.gameIdea, wss);
            } else {
              console.error('No gameId found for start_agent_discussion');
            }
            break;

          case 'request_agent_response':
            if (ws.gameId) {
              await generateSingleAgentResponse(ws.gameId, data.agentName, data.gameIdea, data.history, wss);
            }
            break;

          default:
            console.log('Unknown message type:', data.type);
        }
      } catch (error) {
        console.error('Error handling WebSocket message:', error);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected from WebSocket');
    });

    // Send immediate connection confirmation
    ws.send(JSON.stringify({ 
      type: 'connected', 
      status: 'connected',
      message: 'Connected to AI Game Studio' 
    }));
    
    console.log('Sent connection confirmation to client');
  });

  // Function to orchestrate agent discussion
  async function startAgentDiscussion(gameId: string, gameIdea: string, wss: WebSocketServer) {
    const agentOrder = ['maya', 'alex', 'sam', 'riley', 'jordan', 'casey'];
    const conversationHistory: string[] = [];

    // Broadcast to all clients in this game
    const broadcast = (message: any) => {
      wss.clients.forEach((client: WebSocketClient) => {
        if (client.gameId === gameId && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(message));
        }
      });
    };

    broadcast({
      type: 'discussion_started',
      gameIdea,
      message: 'AI agents are starting their discussion...'
    });

    // Let each agent respond in sequence
    for (let round = 0; round < 2; round++) {
      for (const agentName of agentOrder) {
        // Show typing indicator
        broadcast({
          type: 'agent_typing',
          agentName: AGENT_PERSONALITIES[agentName].name,
          isTyping: true
        });

        // Add delay for realism
        await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));

        try {
          console.log(`Generating response for ${agentName} in round ${round}`);
          const response = await generateAgentResponse(
            agentName,
            gameIdea,
            conversationHistory,
            round === 0 ? 'initial' : 'development'
          );
          console.log(`Generated response for ${agentName}: ${response.substring(0, 50)}...`);

          const message = {
            id: `${Date.now()}-${agentName}`,
            agentName: AGENT_PERSONALITIES[agentName].name,
            message: response,
            timestamp: Date.now(),
            round
          };

          // Save to storage
          await storage.saveConversation({
            gameId,
            agentName: AGENT_PERSONALITIES[agentName].name,
            message: response
          });

          conversationHistory.push(`${AGENT_PERSONALITIES[agentName].name}: ${response}`);

          // Broadcast message
          broadcast({
            type: 'agent_message',
            ...message
          });

          // Remove typing indicator
          broadcast({
            type: 'agent_typing',
            agentName: AGENT_PERSONALITIES[agentName].name,
            isTyping: false
          });

          // Brief pause between agents
          await new Promise(resolve => setTimeout(resolve, 500));

        } catch (error) {
          console.error(`Error getting response from ${agentName}:`, error);
          
          broadcast({
            type: 'agent_typing',
            agentName: AGENT_PERSONALITIES[agentName].name,
            isTyping: false
          });
        }
      }
    }

    // Discussion complete
    broadcast({
      type: 'discussion_complete',
      message: 'Agent discussion complete! Game is ready to build.',
      conversationHistory
    });
  }

  async function generateSingleAgentResponse(
    gameId: string, 
    agentName: string, 
    gameIdea: string, 
    history: string[], 
    wss: WebSocketServer
  ) {
    const broadcast = (message: any) => {
      wss.clients.forEach((client: WebSocketClient) => {
        if (client.gameId === gameId && client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify(message));
        }
      });
    };

    const agent = Object.values(AGENT_PERSONALITIES).find(a => a.name === agentName);
    if (!agent) return;

    broadcast({
      type: 'agent_typing',
      agentName,
      isTyping: true
    });

    try {
      const response = await generateAgentResponse(
        agent.name.split(' ')[0].toLowerCase(),
        gameIdea,
        history,
        'ongoing'
      );

      const message = {
        id: `${Date.now()}-${agentName}`,
        agentName,
        message: response,
        timestamp: Date.now()
      };

      await storage.saveConversation({
        gameId,
        agentName,
        message: response
      });

      broadcast({
        type: 'agent_message',
        ...message
      });

    } catch (error) {
      console.error(`Error generating response for ${agentName}:`, error);
    }

    broadcast({
      type: 'agent_typing',
      agentName,
      isTyping: false
    });
  }

  return httpServer;
}
