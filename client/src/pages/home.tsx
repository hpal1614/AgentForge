import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Gamepad, Zap, Users, Sparkles, Play, Star, TrendingUp, Github, Twitter } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function HomePage() {
  const [, navigate] = useLocation();
  const [gameIdea, setGameIdea] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createGameMutation = useMutation({
    mutationFn: async (data: { gameIdea: string }) => {
      return apiRequest("/api/games", {
        method: "POST",
        body: data,
      });
    },
    onSuccess: (game: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      navigate(`/studio/${game.id}`);
      toast({
        title: "Game Studio Started!",
        description: "Your AI agents are now collaborating to build your game.",
      });
    },
    onError: (error: any) => {
      console.error("Failed to create game:", error);
      toast({
        title: "Creation Failed",
        description: error.message || "Please try again with a different idea.",
        variant: "destructive",
      });
    },
  });

  // Fetch recent games for gallery
  const { data: games = [] } = useQuery({
    queryKey: ["/api/games"],
    staleTime: 30000, // 30 seconds
  }) as { data: any[] };

  const handleCreateGame = () => {
    if (!gameIdea.trim()) {
      toast({
        title: "Game Idea Required",
        description: "Please describe your game idea first.",
        variant: "destructive",
      });
      return;
    }

    if (gameIdea.length < 10) {
      toast({
        title: "More Details Needed", 
        description: "Please provide a more detailed game description.",
        variant: "destructive",
      });
      return;
    }

    createGameMutation.mutate({ gameIdea: gameIdea.trim() });
  };

  const handleExampleClick = (example: string) => {
    setGameIdea(example);
  };

  const exampleIdeas = [
    "A puzzle game where you rotate pipes to connect water flow from source to destination",
    "An endless runner where you change colors to pass through matching barriers", 
    "A precision timing game where you stack blocks to build the perfect tower",
    "A physics-based game where you launch balls to destroy colorful block structures"
  ];

  const agents = [
    { name: "Maya Chen", role: "Creative Director", color: "agent-maya", avatar: "🎨", specialty: "Game Concepts & Vision" },
    { name: "Alex Rodriguez", role: "Tech Lead", color: "agent-alex", avatar: "⚡", specialty: "Core Mechanics & Architecture" },
    { name: "Sam Park", role: "Mediator", color: "agent-sam", avatar: "🤝", specialty: "Team Coordination & Balance" },
    { name: "Riley Kim", role: "Visual Artist", color: "agent-riley", avatar: "🎭", specialty: "Art & Animation" },
    { name: "Jordan Taylor", role: "QA Engineer", color: "agent-jordan", avatar: "🔍", specialty: "Quality & Testing" },
    { name: "Casey Williams", role: "Optimizer", color: "agent-casey", avatar: "🚀", specialty: "Performance & Polish" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 gradient-hero rounded-xl flex items-center justify-center animate-glow">
                <Gamepad className="w-5 h-5 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                AI Game Studio
              </span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#gallery" className="text-slate-400 hover:text-white transition-all duration-300 hover:scale-105">
                Gallery
              </a>
              <a href="#agents" className="text-slate-400 hover:text-white transition-all duration-300 hover:scale-105">
                Our Agents
              </a>
              <a href="#features" className="text-slate-400 hover:text-white transition-all duration-300 hover:scale-105">
                Features
              </a>
              <Button className="gradient-maya-alex hover:shadow-xl hover:shadow-pink-500/25 transition-all duration-300 hover:scale-105 rounded-full px-6">
                <Sparkles className="w-4 h-4 mr-2" />
                Start Creating
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-3 h-3 bg-agent-maya rounded-full animate-pulse-slow opacity-60" />
          <div className="absolute top-1/3 right-1/3 w-2 h-2 bg-agent-alex rounded-full animate-pulse-slow opacity-60" style={{ animationDelay: '1s' }} />
          <div className="absolute bottom-1/4 left-1/3 w-2.5 h-2.5 bg-agent-sam rounded-full animate-pulse-slow opacity-60" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-agent-riley rounded-full animate-pulse-slow opacity-60" style={{ animationDelay: '3s' }} />
          <div className="absolute bottom-1/3 right-1/2 w-1.5 h-1.5 bg-agent-jordan rounded-full animate-pulse-slow opacity-60" style={{ animationDelay: '4s' }} />
          <div className="absolute top-2/3 left-1/2 w-2 h-2 bg-agent-casey rounded-full animate-pulse-slow opacity-60" style={{ animationDelay: '5s' }} />
        </div>
        
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-12">
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 leading-tight">
              Watch <span className="gradient-hero bg-clip-text text-transparent animate-glow">AI Agents</span><br />
              <span className="text-4xl md:text-6xl lg:text-7xl">Build Your Game</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-300 max-w-4xl mx-auto mb-12 leading-relaxed">
              Six specialized AI developers with distinct personalities collaborate, argue, and create 
              <span className="text-white font-semibold"> Voodoo-quality mobile games</span> in real-time.
              <br />
              <span className="text-agent-maya font-medium">It's Netflix meets game development.</span>
            </p>
          </div>
          
          {/* Game Idea Input - Enhanced */}
          <div className="max-w-3xl mx-auto mb-16">
            <div className="glass-card rounded-2xl p-8 mb-8">
              <div className="flex flex-col md:flex-row gap-4">
                <Input 
                  value={gameIdea}
                  onChange={(e) => setGameIdea(e.target.value)}
                  placeholder="Describe your game idea in detail..." 
                  className="flex-1 bg-slate-800/50 border-slate-600 rounded-xl px-6 py-4 text-lg text-white placeholder-slate-400 focus:border-agent-maya focus:ring-2 focus:ring-agent-maya/20 transition-all duration-300"
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateGame()}
                />
                <Button 
                  onClick={handleCreateGame}
                  disabled={createGameMutation.isPending}
                  size="lg"
                  className="gradient-maya-alex rounded-xl px-8 py-4 text-lg font-semibold hover:shadow-2xl hover:shadow-pink-500/30 transition-all duration-300 hover:scale-105 min-w-[160px]"
                >
                  {createGameMutation.isPending ? (
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-3" />
                  ) : (
                    <Zap className="w-5 h-5 mr-3" />
                  )}
                  Create Game
                </Button>
              </div>
            </div>
            
            {/* Example Ideas */}
            <div className="text-left">
              <p className="text-slate-400 mb-4 font-medium">💡 Try these popular ideas:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {exampleIdeas.map((example, index) => (
                  <button
                    key={index}
                    onClick={() => handleExampleClick(example)}
                    className="p-4 text-left bg-slate-800/30 hover:bg-slate-700/50 border border-slate-700 hover:border-slate-600 rounded-lg transition-all duration-300 hover:scale-[1.02] text-sm text-slate-300 hover:text-white"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Meet Our AI Agents Section */}
      <section id="agents" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Meet Your <span className="gradient-hero bg-clip-text text-transparent">AI Development Team</span>
          </h2>
          <p className="text-xl text-slate-300 max-w-3xl mx-auto">
            Each agent has a unique personality, expertise, and role in creating your perfect game
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {agents.map((agent, index) => (
            <Card key={agent.name} className={`glass-card hover:shadow-2xl hover:shadow-${agent.color}/20 transition-all duration-500 hover:scale-105 border-0 group`}>
              <CardContent className="p-8 text-center">
                <div className={`w-20 h-20 bg-${agent.color} rounded-2xl flex items-center justify-center text-3xl mb-6 mx-auto group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-${agent.color}/30`}>
                  {agent.avatar}
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{agent.name}</h3>
                <Badge className={`bg-${agent.color}/20 text-${agent.color} border-${agent.color}/30 mb-4`}>
                  {agent.role}
                </Badge>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {agent.specialty}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            <span className="gradient-hero bg-clip-text text-transparent">Revolutionary</span> Game Development
          </h2>
          <p className="text-xl text-slate-300 max-w-3xl mx-auto">
            Experience the future of game creation with AI-powered collaboration
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="glass-card border-0 hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-8 text-center">
              <Users className="w-16 h-16 text-agent-maya mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-white mb-4">Real-Time Collaboration</h3>
              <p className="text-slate-400">Watch AI agents debate, collaborate, and build your game together with distinct personalities</p>
            </CardContent>
          </Card>
          
          <Card className="glass-card border-0 hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-8 text-center">
              <Gamepad className="w-16 h-16 text-agent-alex mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-white mb-4">Instant Game Preview</h3>
              <p className="text-slate-400">See your game come to life with real-time preview and playable prototypes</p>
            </CardContent>
          </Card>
          
          <Card className="glass-card border-0 hover:shadow-xl transition-all duration-300 hover:scale-105">
            <CardContent className="p-8 text-center">
              <TrendingUp className="w-16 h-16 text-agent-sam mx-auto mb-6" />
              <h3 className="text-2xl font-bold text-white mb-4">Quality Metrics</h3>
              <p className="text-slate-400">Track development progress with detailed quality scores and performance metrics</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Gallery Section */}
      {games.length > 0 && (
        <section id="gallery" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Recent <span className="gradient-hero bg-clip-text text-transparent">Creations</span>
            </h2>
            <p className="text-xl text-slate-300">
              Games created by our AI development team
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {games.slice(0, 6).map((game: any, index: number) => (
              <Card key={game.id} className="glass-card border-0 hover:shadow-xl transition-all duration-300 hover:scale-105 group cursor-pointer"
                    onClick={() => navigate(`/studio/${game.id}`)}>
                <CardContent className="p-6">
                  <div className="w-full h-32 bg-slate-800 rounded-lg mb-4 flex items-center justify-center group-hover:bg-slate-700 transition-colors">
                    <Play className="w-8 h-8 text-slate-400 group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-agent-maya transition-colors">
                    {game.title}
                  </h3>
                  <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                    {game.description}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm text-slate-300">{game.qualityScore || 7}/10</span>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {new Date(game.createdAt).toLocaleDateString()}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-16 px-4 sm:px-6 lg:px-8 border-t border-slate-800 mt-24">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-3 mb-8">
            <div className="w-10 h-10 gradient-hero rounded-xl flex items-center justify-center">
              <Gamepad className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              AI Game Studio
            </span>
          </div>
          <p className="text-slate-400 mb-8 max-w-2xl mx-auto">
            Revolutionizing game development through AI collaboration. 
            Watch creativity unfold as six unique AI personalities build your perfect game.
          </p>
          <div className="flex items-center justify-center space-x-6">
            <a href="#" className="text-slate-400 hover:text-white transition-colors">
              <Github className="w-6 h-6" />
            </a>
            <a href="#" className="text-slate-400 hover:text-white transition-colors">
              <Twitter className="w-6 h-6" />
            </a>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-800">
            <p className="text-slate-500 text-sm">
              © 2024 AI Game Studio. Powered by next-generation AI collaboration.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}