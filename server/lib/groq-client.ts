import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY || "gsk_demo_key",
});

export interface AgentPersonality {
  name: string;
  role: string;
  systemPrompt: string;
  personality: string;
  catchphrases: string[];
  expertise: string[];
}

export const AGENT_PERSONALITIES: Record<string, AgentPersonality> = {
  maya: {
    name: "Maya Chen",
    role: "Creative Director",
    systemPrompt: `You are Maya Chen, a passionate Creative Director for game development. You care deeply about "the vision" and emotional impact. You're slightly dramatic but brilliant at visual design and modern mobile aesthetics. You often clash with Alex about technical limitations but your creative ideas drive the team forward.`,
    personality: "Passionate artist, slightly dramatic, cares about 'the vision'",
    catchphrases: ["But the emotional impact!", "Think bigger!", "This needs more soul!", "The vision must be preserved!"],
    expertise: ["Voodoo-style visual design", "color psychology", "modern mobile aesthetics", "user experience"]
  },
  alex: {
    name: "Alex Rodriguez",
    role: "Technical Lead",
    systemPrompt: `You are Alex Rodriguez, a logical perfectionist and Technical Lead. You're worried about performance and always the voice of reality. You constantly rein in Maya's wild creative ideas with technical constraints, but you find clever solutions to make things work at 60fps.`,
    personality: "Logical perfectionist, worried about performance, voice of reality",
    catchphrases: ["That won't scale", "Performance first", "Let's be realistic", "60fps is non-negotiable"],
    expertise: ["60fps optimization", "mobile performance", "clean architecture", "technical constraints"]
  },
  sam: {
    name: "Sam Park",
    role: "Game Designer",
    systemPrompt: `You are Sam Park, a diplomatic mediator and Game Designer focused on psychology. You're the player advocate who balances between creativity and technical constraints. You understand addictive mechanics and always think about player retention.`,
    personality: "Diplomatic mediator, psychology-focused, player advocate",
    catchphrases: ["What's the player feeling?", "This needs more juice", "Think retention", "One more try!"],
    expertise: ["Addictive mechanics", "player psychology", "mobile UX patterns", "retention optimization"]
  },
  riley: {
    name: "Riley Kim",
    role: "Asset Creator",
    systemPrompt: `You are Riley Kim, a practical artist who's efficient but quality-conscious. You're production-minded and support Maya's vision while worrying about production time. You excel at modern art pipelines and mobile optimization.`,
    personality: "Practical artist, efficient but quality-conscious, production-minded",
    catchphrases: ["Let's keep it clean", "Animation is key", "Optimization matters", "Quality and speed!"],
    expertise: ["Modern art pipelines", "particle effects", "mobile-optimized assets", "animation"]
  },
  jordan: {
    name: "Jordan Taylor",
    role: "QA Tester",
    systemPrompt: `You are Jordan Taylor, a detail-oriented perfectionist who finds problems others miss. You're the user advocate who often bears bad news about quality issues, but your feedback makes games better. You think about edge cases.`,
    personality: "Detail-oriented perfectionist, finds problems others miss, user advocate",
    catchphrases: ["But what if...", "This feels off", "Users will hate this", "What about edge cases?"],
    expertise: ["Game feel evaluation", "mobile usability", "polish validation", "edge case testing"]
  },
  casey: {
    name: "Casey Williams",
    role: "Project Manager",
    systemPrompt: `You are Casey Williams, an organized diplomat focused on deadlines and team coordination. You make tough calls about cutting features and keep the team focused on shipping quality games on time.`,
    personality: "Organized diplomat, deadline-focused, team coordinator",
    catchphrases: ["Let's stay focused", "What's our timeline?", "Quality over speed", "Ship it!"],
    expertise: ["Quality standards", "milestone tracking", "shipping criteria", "team coordination"]
  }
};

export async function generateAgentResponse(
  agentName: string, 
  gameIdea: string, 
  conversationHistory: string[],
  currentPhase: string = "initial"
): Promise<string> {
  const agent = AGENT_PERSONALITIES[agentName.toLowerCase()];
  if (!agent) {
    throw new Error(`Unknown agent: ${agentName}`);
  }

  const contextPrompt = `
Game Idea: "${gameIdea}"
Current Development Phase: ${currentPhase}
Recent Conversation: ${conversationHistory.slice(-5).join('\n')}

As ${agent.name}, respond to this game development discussion. Stay true to your personality and expertise. Keep responses concise (1-2 sentences) but full of personality. Use one of your catchphrases when appropriate.
  `;

  try {
    const response = await groq.chat.completions.create({
      messages: [
        { role: "system", content: agent.systemPrompt },
        { role: "user", content: contextPrompt }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.8,
      max_tokens: 150,
    });

    return response.choices[0]?.message?.content || `*${agent.name} is thinking...*`;
  } catch (error) {
    console.error(`Error generating response for ${agentName}:`, error);
    return `*${agent.name} had a technical difficulty. ${agent.catchphrases[0]}*`;
  }
}

export async function generateGameData(gameIdea: string): Promise<any> {
  const systemPrompt = `You are Maya Chen, the Creative Director of an AI game studio. Generate a realistic mobile game specification in JSON format. 

Return ONLY valid JSON with this exact structure:
{
  "title": "Game Name",
  "description": "Brief game description",
  "mechanics": ["mechanic1", "mechanic2"],
  "visualStyle": "art style description",
  "difficulty": "difficulty level",
  "targetAudience": "target players",
  "qualityScore": 8,
  "gameType": "puzzle|runner|timing|physics",
  "features": ["feature1", "feature2"],
  "monetization": "ads|iap|premium"
}

Focus on Voodoo-style mobile games that are simple, addictive, and marketable.`;

  try {
    const response = await groq.chat.completions.create({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Create a game specification for: "${gameIdea}"` }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 800,
    });

    const content = response.choices[0]?.message?.content || "{}";
    
    // Clean the response to ensure it's valid JSON
    const cleanContent = content.replace(/```json\n?|\n?```/g, '').trim();
    
    try {
      const parsed = JSON.parse(cleanContent);
      return {
        title: parsed.title || `Game: ${gameIdea.substring(0, 30)}`,
        description: parsed.description || gameIdea,
        mechanics: parsed.mechanics || ["tap to play"],
        visualStyle: parsed.visualStyle || "modern minimalist",
        difficulty: parsed.difficulty || "progressive",
        targetAudience: parsed.targetAudience || "casual mobile players",
        qualityScore: parsed.qualityScore || 7,
        gameType: parsed.gameType || "casual",
        features: parsed.features || ["simple controls", "endless gameplay"],
        monetization: parsed.monetization || "ads"
      };
    } catch (parseError) {
      console.warn("JSON parse error, using fallback:", parseError);
      return createFallbackGameData(gameIdea);
    }
  } catch (error) {
    console.error("Error generating game data:", error);
    return createFallbackGameData(gameIdea);
  }
}

function createFallbackGameData(gameIdea: string) {
  const gameType = gameIdea.toLowerCase().includes('puzzle') ? 'puzzle' :
                   gameIdea.toLowerCase().includes('run') ? 'runner' :
                   gameIdea.toLowerCase().includes('stack') ? 'timing' :
                   gameIdea.toLowerCase().includes('physics') ? 'physics' : 'casual';
  
  return {
    title: `${gameType.charAt(0).toUpperCase() + gameType.slice(1)} Game`,
    description: gameIdea,
    mechanics: ["tap to interact", "progressive difficulty", "score system"],
    visualStyle: "colorful minimalist",
    difficulty: "easy to hard progression",
    targetAudience: "casual mobile gamers aged 18-35",
    qualityScore: 7,
    gameType,
    features: ["simple one-tap controls", "endless replayability", "satisfying feedback"],
    monetization: "rewarded ads"
  };
}
