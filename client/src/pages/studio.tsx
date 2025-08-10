import { useEffect, useState, useRef } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import AgentAvatars from "@/components/agent-avatars";
import AgentChat from "@/components/agent-chat";
import GamePreview from "@/components/game-preview";
import QualityMetrics from "@/components/quality-metrics";
import { AGENTS } from "@/lib/agents";
import { socketClient } from "@/lib/socket-client";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import type { AgentMessage } from "@shared/schema";
import { ArrowLeft, Share2, Download, Play, Settings, Maximize2 } from "lucide-react";

export default function Studio() {
  const { gameId } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // State management
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [typingAgents, setTypingAgents] = useState<string[]>([]);
  const [isDiscussionActive, setIsDiscussionActive] = useState(false);
  const [buildProgress, setBuildProgress] = useState(0);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('connecting');
  const [activeView, setActiveView] = useState<'chat' | 'preview' | 'metrics'>('chat');
  const initRef = useRef(false);

  // Fetch game data
  const { data: game, isLoading: gameLoading, error: gameError } = useQuery({
    queryKey: ["/api/games", gameId],
    enabled: !!gameId,
  }) as { data: any; isLoading: boolean; error: any };

  // Quality metrics state
  const [qualityMetrics, setQualityMetrics] = useState({
    performance: 0,
    design: 0,
    gameplay: 0,
    polish: 0,
    overall: 0
  });

  // Development milestones
  const [milestones, setMilestones] = useState<Array<{
    name: string;
    progress: number;
    agent: string;
    status: 'pending' | 'in-progress' | 'complete';
  }>>([
    { name: 'Concept & Design', progress: 0, agent: 'Maya Chen', status: 'pending' },
    { name: 'Core Mechanics', progress: 0, agent: 'Alex Rodriguez', status: 'pending' },
    { name: 'Visual Assets', progress: 0, agent: 'Riley Kim', status: 'pending' },
    { name: 'Game Balance', progress: 0, agent: 'Sam Park', status: 'pending' },
    { name: 'Quality Assurance', progress: 0, agent: 'Jordan Taylor', status: 'pending' },
    { name: 'Polish & Optimization', progress: 0, agent: 'Casey Williams', status: 'pending' },
  ]);

  // WebSocket event handlers - Set up immediately when component mounts
  useEffect(() => {
    console.log('Studio: Setting up WebSocket listeners for gameId:', gameId);
    if (!gameId) return;

    // Clear any existing listeners first
    socketClient.off('connected');
    socketClient.off('disconnected');
    socketClient.off('error');
    socketClient.off('connection_failed');
    socketClient.off('discussion_started');
    socketClient.off('agent_message');
    socketClient.off('agent_typing');
    socketClient.off('discussion_complete');

    // Connection status handlers
    socketClient.on('connected', (data) => {
      console.log('Studio: Received connected event with data:', data);
      setConnectionStatus('connected');
      
      toast({
        title: "AI Studio Connected", 
        description: "Agents are ready to collaborate!",
      });
    });

    socketClient.on('disconnected', () => {
      setConnectionStatus('disconnected');
    });

    socketClient.on('error', () => {
      setConnectionStatus('error');
      toast({
        title: "Connection Error",
        description: "Failed to connect to AI agents. Retrying...",
        variant: "destructive",
      });
    });

    socketClient.on('connection_failed', () => {
      toast({
        title: "Connection Failed",
        description: "Unable to connect to AI agents after multiple attempts.",
        variant: "destructive",
      });
    });

    // Agent discussion handlers
    socketClient.on('discussion_started', (data) => {
      setIsDiscussionActive(true);
      setBuildProgress(10);
      setMilestones(prev => prev.map(m => 
        m.name === 'Concept & Design' 
          ? { ...m, status: 'in-progress', progress: 25 }
          : m
      ));
      toast({
        title: "Agent Discussion Started",
        description: "AI agents are analyzing your game idea...",
      });
    });

    socketClient.on('agent_message', (data: AgentMessage) => {
      setMessages(prev => [...prev, data]);
      
      // Update progress based on message content and agent
      updateProgressFromMessage(data);
      
      // Remove from typing indicators
      setTypingAgents(prev => prev.filter(agent => agent !== data.agentName));
    });

    socketClient.on('agent_typing', (data: { agentName: string; isTyping: boolean }) => {
      setTypingAgents(prev => {
        if (data.isTyping && !prev.includes(data.agentName)) {
          return [...prev, data.agentName];
        } else if (!data.isTyping) {
          return prev.filter(agent => agent !== data.agentName);
        }
        return prev;
      });
    });

    socketClient.on('discussion_complete', (data) => {
      setIsDiscussionActive(false);
      setBuildProgress(100);
      setMilestones(prev => prev.map(m => ({ ...m, status: 'complete', progress: 100 })));
      setQualityMetrics({
        performance: 8,
        design: 9,
        gameplay: 8,
        polish: 7,
        overall: 8
      });
      
      toast({
        title: "Game Construction Complete!",
        description: "Your game is ready to play and download.",
      });
    });

    // Join the game immediately if already connected
    socketClient.joinGame(gameId);

    return () => {
      socketClient.off('connected');
      socketClient.off('disconnected');
      socketClient.off('error');
      socketClient.off('connection_failed');
      socketClient.off('discussion_started');
      socketClient.off('agent_message');
      socketClient.off('agent_typing');
      socketClient.off('discussion_complete');
    };
  }, [gameId, toast]);

  // Auto-start discussion when game loads and connected
  useEffect(() => {
    if (game && connectionStatus === 'connected' && messages.length === 0 && !isDiscussionActive) {
      console.log('Auto-starting agent discussion for game:', game.title);
      const timer = setTimeout(() => {
        socketClient.startAgentDiscussion(game.description);
        setIsDiscussionActive(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [game, connectionStatus, messages.length, isDiscussionActive]);

  // Manual start button for testing
  const startAgentDiscussion = () => {
    console.log('startAgentDiscussion called - Game:', game?.title, 'Status:', connectionStatus);
    if (game && connectionStatus === 'connected') {
      console.log('Manually starting agent discussion for game:', game.title);
      socketClient.startAgentDiscussion(game.description);
      setIsDiscussionActive(true);
      toast({
        title: "Starting AI Discussion",
        description: "Agents are analyzing your game idea...",
      });
    } else {
      console.log('Cannot start discussion - connectionStatus:', connectionStatus, 'game:', !!game);
      toast({
        title: "Connection Issue",
        description: `Status: ${connectionStatus}. Please wait for connection to establish.`,
        variant: "destructive",
      });
    }
  };

  const updateProgressFromMessage = (message: AgentMessage) => {
    const progressIncrement = Math.floor(Math.random() * 10) + 5; // 5-15% increase
    setBuildProgress(prev => Math.min(prev + progressIncrement, 95));

    // Update milestones based on agent
    const agentMilestoneMap: Record<string, string> = {
      'Maya Chen': 'Concept & Design',
      'Alex Rodriguez': 'Core Mechanics',
      'Riley Kim': 'Visual Assets',
      'Sam Park': 'Game Balance',
      'Jordan Taylor': 'Quality Assurance',
      'Casey Williams': 'Polish & Optimization',
    };

    const milestoneKey = agentMilestoneMap[message.agentName];
    if (milestoneKey) {
      setMilestones(prev => prev.map(m => {
        if (m.name === milestoneKey && m.status === 'pending') {
          return { ...m, status: 'in-progress', progress: 25 };
        } else if (m.name === milestoneKey && m.status === 'in-progress') {
          return { ...m, progress: Math.min(m.progress + 25, 100) };
        }
        return m;
      }));
    }

    // Update quality metrics gradually
    setQualityMetrics(prev => ({
      performance: Math.min(prev.performance + 0.2, 9),
      design: Math.min(prev.design + 0.3, 9),
      gameplay: Math.min(prev.gameplay + 0.2, 8),
      polish: Math.min(prev.polish + 0.1, 7),
      overall: Math.min((prev.performance + prev.design + prev.gameplay + prev.polish) / 4, 8.5)
    }));
  };

  const handleAgentClick = (agentName: string) => {
    if (game && connectionStatus === 'connected') {
      socketClient.requestAgentResponse(agentName, game.description, messages.map(m => m.message));
    }
  };

  const handleRequestResponse = (agentName: string) => {
    handleAgentClick(agentName);
    toast({
      title: "Agent Summoned",
      description: `${agentName} is thinking of a response...`,
    });
  };

  const handlePlayGame = () => {
    toast({
      title: "Game Launched",
      description: "Opening game in new window...",
    });
    // In a real implementation, this would open the game
  };

  const handleDownloadGame = () => {
    toast({
      title: "Download Started",
      description: "Preparing game files for download...",
    });
    // In a real implementation, this would trigger game download
  };

  const handleShareGame = () => {
    if (navigator.share && game) {
      navigator.share({
        title: game.title,
        text: `Check out this AI-generated game: ${game.title}`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link Copied",
        description: "Game link copied to clipboard!",
      });
    }
  };

  // Error states
  if (gameError) {
    return (
      <div className="min-h-screen bg-slate-850 text-white flex items-center justify-center">
        <Card className="max-w-md mx-4 bg-slate-800 border-slate-600">
          <CardContent className="p-8 text-center">
            <div className="text-red-500 text-4xl mb-4">⚠️</div>
            <h2 className="text-xl font-bold mb-2">Game Not Found</h2>
            <p className="text-slate-400 mb-4">The requested game could not be loaded.</p>
            <Button onClick={() => navigate("/")} variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Loading state
  if (gameLoading) {
    return (
      <div className="min-h-screen bg-slate-850 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 border-2 border-agent-maya border-t-transparent rounded-full mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Loading AI Studio</h2>
          <p className="text-slate-400">Preparing your game development environment...</p>
        </div>
      </div>
    );
  }

  // Mobile layout
  if (isMobile) {
    return (
      <div className="min-h-screen bg-slate-850 text-white">
        {/* Mobile Header */}
        <div className="sticky top-0 z-50 bg-slate-850/95 backdrop-blur-sm border-b border-slate-750 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate("/")}
                className="text-slate-400 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="font-bold text-sm">{game?.title || "AI Game Studio"}</h1>
                <div className="flex items-center space-x-2 text-xs text-slate-400">
                  <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span>{connectionStatus}</span>
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleShareGame}
                className="text-slate-400 hover:text-white"
              >
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          {/* Mobile Tab Navigation */}
          <div className="flex mt-4 bg-slate-800 rounded-lg p-1">
            {[
              { key: 'chat', label: 'Agents', icon: '👥' },
              { key: 'preview', label: 'Game', icon: '🎮' },
              { key: 'metrics', label: 'Stats', icon: '📊' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveView(tab.key as any)}
                className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                  activeView === tab.key 
                    ? 'bg-agent-maya text-white' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Content */}
        <div className="h-[calc(100vh-140px)]">
          {activeView === 'chat' && (
            <div className="h-full flex flex-col">
              <div className="p-4">
                <AgentAvatars
                  agents={AGENTS.map(agent => ({
                    name: agent.name,
                    role: agent.role,
                    isActive: messages.some(m => m.agentName === agent.name),
                    isTyping: typingAgents.includes(agent.name),
                  }))}
                  onAgentClick={handleAgentClick}
                />
              </div>
              <Separator />
              <div className="flex-1">
                {/* Start Discussion Button */}
                {messages.length === 0 && !isDiscussionActive && (
                  <div className="p-4 text-center">
                    <Button 
                      onClick={startAgentDiscussion}
                      disabled={connectionStatus !== 'connected'}
                      className="bg-agent-maya hover:bg-agent-maya/80 text-white"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start AI Discussion
                    </Button>
                  </div>
                )}
                <AgentChat
                  messages={messages}
                  typingAgents={typingAgents}
                  onRequestResponse={handleRequestResponse}
                />
              </div>
            </div>
          )}

          {activeView === 'preview' && (
            <GamePreview
              gameData={game?.gameData}
              isBuilding={isDiscussionActive}
              buildProgress={buildProgress}
              onPlayGame={handlePlayGame}
              onDownloadGame={handleDownloadGame}
            />
          )}

          {activeView === 'metrics' && (
            <div className="h-full overflow-auto p-4">
              <QualityMetrics
                metrics={qualityMetrics}
                milestones={milestones}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Desktop layout
  return (
    <div className="min-h-screen bg-slate-850 text-white">
      {/* Desktop Header */}
      <div className="sticky top-0 z-50 bg-slate-850/95 backdrop-blur-sm border-b border-slate-750">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                onClick={() => navigate("/")}
                className="text-slate-400 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div>
                <h1 className="text-xl font-bold">{game?.title || "AI Game Studio"}</h1>
                <p className="text-sm text-slate-400 max-w-md truncate">{game?.description}</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-sm">
                <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="text-slate-400 capitalize">{connectionStatus}</span>
              </div>
              
              <div className="flex space-x-2">
                <Button 
                  variant="outline"
                  size="sm"
                  onClick={handleShareGame}
                  className="border-slate-600 text-slate-300 hover:bg-slate-800"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
                
                <Button 
                  variant="outline"
                  size="sm"
                  disabled={buildProgress < 100}
                  onClick={handleDownloadGame}
                  className="border-slate-600 text-slate-300 hover:bg-slate-800"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download
                </Button>

                <Button 
                  size="sm"
                  disabled={buildProgress < 100}
                  onClick={handlePlayGame}
                  className="gradient-maya-alex"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Play Game
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Studio Interface */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid lg:grid-cols-12 gap-6 h-[calc(100vh-180px)]">
          {/* Agent Chat Theater - Left Panel */}
          <div className="lg:col-span-4">
            <Card className="h-full bg-slate-800 border-slate-600">
              <div className="h-full flex flex-col">
                <div className="p-4">
                  <AgentAvatars
                    agents={AGENTS.map(agent => ({
                      name: agent.name,
                      role: agent.role,
                      isActive: messages.some(m => m.agentName === agent.name),
                      isTyping: typingAgents.includes(agent.name),
                    }))}
                    onAgentClick={handleAgentClick}
                  />
                </div>
                <Separator />
                <div className="flex-1 min-h-0">
                  {/* Start Discussion Button for Desktop */}
                  {messages.length === 0 && !isDiscussionActive && (
                    <div className="p-4 text-center">
                      <Button 
                        onClick={startAgentDiscussion}
                        disabled={connectionStatus !== 'connected'}
                        className="bg-agent-maya hover:bg-agent-maya/80 text-white"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Start AI Discussion
                      </Button>
                      <p className="text-sm text-slate-400 mt-2">
                        {connectionStatus === 'connected' 
                          ? 'Click to begin agent collaboration' 
                          : 'Connecting to AI agents...'}
                      </p>
                    </div>
                  )}
                  <AgentChat
                    messages={messages}
                    typingAgents={typingAgents}
                    onRequestResponse={handleRequestResponse}
                  />
                </div>
              </div>
            </Card>
          </div>

          {/* Game Preview - Center Panel */}
          <div className="lg:col-span-5">
            <Card className="h-full bg-slate-800 border-slate-600">
              <GamePreview
                gameData={game?.gameData}
                isBuilding={isDiscussionActive}
                buildProgress={buildProgress}
                onPlayGame={handlePlayGame}
                onDownloadGame={handleDownloadGame}
              />
            </Card>
          </div>

          {/* Quality Metrics - Right Panel */}
          <div className="lg:col-span-3">
            <Card className="h-full bg-slate-800 border-slate-600">
              <div className="h-full overflow-auto">
                <QualityMetrics
                  metrics={qualityMetrics}
                  milestones={milestones}
                />
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
