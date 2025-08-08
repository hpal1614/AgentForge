import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import AgentAvatars from "@/components/agent-avatars";
import { AGENTS } from "@/lib/agents";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Gamepad, Play, GalleryThumbnails, Users, Star, Download, Zap } from "lucide-react";

export default function Home() {
  const [, navigate] = useLocation();
  const [gameIdea, setGameIdea] = useState("");
  const { toast } = useToast();

  // Fetch recent games for gallery
  const { data: games = [] } = useQuery({
    queryKey: ["/api/games"],
    staleTime: 30000, // 30 seconds
  }) as { data: any[] };

  // Create new game mutation
  const createGameMutation = useMutation({
    mutationFn: async (data: { gameIdea: string }) => {
      const response = await apiRequest("POST", "/api/games", data);
      return response.json();
    },
    onSuccess: (game) => {
      toast({
        title: "Game Creation Started!",
        description: "Your AI agents are now collaborating to build your game.",
      });
      navigate(`/studio/${game.id}`);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to start game creation. Please try again.",
        variant: "destructive",
      });
    },
  });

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

  return (
    <div className="min-h-screen bg-slate-850 text-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-850/95 backdrop-blur-sm border-b border-slate-750">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-agent-maya to-agent-alex rounded-lg flex items-center justify-center">
                <Gamepad className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-bold">AI Game Studio</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
              <a href="#gallery" className="text-slate-400 hover:text-white transition-colors">GalleryThumbnails</a>
              <a href="#features" className="text-slate-400 hover:text-white transition-colors">Features</a>
              <a href="#agents" className="text-slate-400 hover:text-white transition-colors">Agents</a>
              <Button className="gradient-maya-alex hover:shadow-lg hover:shadow-agent-maya/25 transition-all">
                Start Creating
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        {/* Animated background particles */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-agent-maya rounded-full animate-pulse-slow" />
          <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-agent-alex rounded-full animate-pulse-slow" style={{ animationDelay: '1s' }} />
          <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-agent-sam rounded-full animate-pulse-slow" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 right-1/4 w-1 h-1 bg-agent-riley rounded-full animate-pulse-slow" style={{ animationDelay: '3s' }} />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
              Watch <span className="bg-gradient-to-r from-agent-maya via-agent-alex to-agent-sam bg-clip-text text-transparent">AI Agents</span><br />
              Build Your Game
            </h1>
            <p className="text-lg md:text-xl text-slate-400 max-w-3xl mx-auto mb-8">
              Six specialized AI developers collaborate, argue, and create Voodoo-quality mobile games in real-time. 
              It's Netflix meets game development.
            </p>
          </div>
          
          {/* Game Idea Input */}
          <div className="max-w-2xl mx-auto mb-12">
            <div className="relative">
              <Input 
                value={gameIdea}
                onChange={(e) => setGameIdea(e.target.value)}
                placeholder="Describe your game idea in one sentence..." 
                className="w-full bg-slate-800 border-slate-600 rounded-xl px-6 py-4 text-white placeholder-slate-400 focus:border-agent-maya focus:ring-2 focus:ring-agent-maya/20 pr-32"
                onKeyDown={(e) => e.key === 'Enter' && handleCreateGame()}
              />
              <Button 
                onClick={handleCreateGame}
                disabled={createGameMutation.isPending}
                className="absolute right-2 top-2 bottom-2 px-6 gradient-maya-alex rounded-lg font-medium hover:shadow-lg transition-all"
              >
                {createGameMutation.isPending ? (
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                ) : (
                  <Zap className="w-4 h-4 mr-2" />
                )}
                Create Game
              </Button>
            </div>
            
            {/* Example Ideas */}
            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              <span className="text-sm text-slate-400">Try:</span>
              {exampleIdeas.slice(0, 2).map((idea, index) => (
                <button
                  key={index}
                  onClick={() => handleExampleClick(idea)}
                  className="text-sm text-agent-maya hover:text-agent-alex transition-colors"
                >
                  "{idea.substring(0, 30)}..."
                </button>
              ))}
            </div>
          </div>
          
          {/* Agent Preview */}
          <div id="agents" className="mb-12">
            <AgentAvatars 
              agents={AGENTS.map(agent => ({
                name: agent.name,
                role: agent.role
              }))}
            />
          </div>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => handleExampleClick(exampleIdeas[0])}
              className="px-8 py-4 gradient-maya-alex rounded-xl font-semibold text-lg hover:shadow-xl hover:shadow-agent-maya/30 transition-all transform hover:scale-105"
            >
              <Play className="w-5 h-5 mr-2" />
              Watch Demo Studio
            </Button>
            <Button 
              variant="outline"
              onClick={() => document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-4 bg-slate-800 border-slate-600 rounded-xl font-semibold text-lg hover:border-slate-500 transition-all"
            >
              <GalleryThumbnails className="w-5 h-5 mr-2" />
              Browse Game GalleryThumbnails
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Why Developers Are <span className="bg-gradient-to-r from-agent-maya to-agent-alex bg-clip-text text-transparent">Addicted</span>
            </h2>
            <p className="text-xl text-slate-400 max-w-3xl mx-auto">
              It's not just about the games. It's about watching Maya argue with Alex about visual design while Sam mediates and Jordan finds problems no one thought of.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-slate-800 border-slate-600 hover:border-agent-maya transition-all group">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-gradient-to-br from-agent-maya to-agent-alex rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-white">Agent Personalities</h3>
                <p className="text-slate-400 mb-4">Six distinct AI developers with real personalities, relationships, and creative conflicts. Watch Maya clash with Alex over visual design!</p>
                <div className="flex space-x-2">
                  <div className="w-6 h-6 bg-agent-maya rounded-full border-2 border-slate-800" />
                  <div className="w-6 h-6 bg-agent-alex rounded-full border-2 border-slate-800 -ml-2" />
                  <div className="w-6 h-6 bg-agent-sam rounded-full border-2 border-slate-800 -ml-2" />
                  <span className="text-sm text-slate-400 ml-2">+3 more</span>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-slate-800 border-slate-600 hover:border-agent-sam transition-all group">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-gradient-to-br from-agent-sam to-agent-riley rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Gamepad className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-white">Voodoo-Quality Games</h3>
                <p className="text-slate-400 mb-4">Professional 60fps mobile games indistinguishable from indie studios. Every game is optimized, polished, and ready to publish.</p>
                <div className="flex items-center space-x-4 text-sm">
                  <Badge variant="outline" className="text-green-400 border-green-400">60fps</Badge>
                  <Badge variant="outline" className="text-blue-400 border-blue-400">Mobile-First</Badge>
                  <Badge variant="outline" className="text-yellow-400 border-yellow-400">8.5/10 Avg</Badge>
                </div>
              </CardContent>
            </Card>
            
            <Card className="bg-slate-800 border-slate-600 hover:border-agent-riley transition-all group">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-gradient-to-br from-agent-riley to-agent-jordan rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-white">Social Virality</h3>
                <p className="text-slate-400 mb-4">Share both your games AND the hilarious agent conversations. Watch development drama go viral on social media.</p>
                <div className="flex space-x-3 text-sm">
                  <Badge className="bg-blue-500/20 text-blue-400">Twitter</Badge>
                  <Badge className="bg-purple-500/20 text-purple-400">TikTok</Badge>
                  <Badge className="bg-green-500/20 text-green-400">Discord</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* GalleryThumbnails Preview */}
      <section id="gallery" className="py-20 bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Community <span className="bg-gradient-to-r from-agent-sam to-agent-riley bg-clip-text text-transparent">Creations</span>
            </h2>
            <p className="text-xl text-slate-400 max-w-3xl mx-auto">
              See what developers around the world are creating. From addictive puzzles to viral arcade games.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {games.length > 0 ? (
              games.slice(0, 6).map((game: any) => (
                <Card key={game.id} className="bg-slate-850 border-slate-600 hover:border-agent-maya transition-all group hover:shadow-xl hover:shadow-agent-maya/10">
                  <div className="aspect-video bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500 rounded-t-lg flex items-center justify-center">
                    <div className="text-center text-white">
                      <Gamepad className="w-12 h-12 mb-2 mx-auto" />
                      <p className="text-sm font-medium">{game.title}</p>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="font-bold mb-2 text-white">{game.title}</h3>
                    <p className="text-sm text-slate-400 mb-4 line-clamp-2">{game.description}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm text-white">{game.qualityScore}/10</span>
                      </div>
                      <div className="flex items-center space-x-1 text-xs text-slate-400">
                        <Download className="w-3 h-3" />
                        <span>{game.downloadCount || 0}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              // Placeholder cards when no games are loaded
              Array.from({ length: 3 }, (_, i) => (
                <Card key={i} className="bg-slate-850 border-slate-600 hover:border-agent-maya transition-all group hover:shadow-xl hover:shadow-agent-maya/10">
                  <div className={`aspect-video rounded-t-lg flex items-center justify-center ${
                    i === 0 ? 'bg-gradient-to-br from-purple-600 via-blue-600 to-cyan-500' :
                    i === 1 ? 'bg-gradient-to-br from-green-600 via-emerald-500 to-teal-500' :
                    'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500'
                  }`}>
                    <div className="text-center text-white">
                      <Gamepad className="w-12 h-12 mb-2 mx-auto" />
                      <p className="text-sm font-medium">
                        {i === 0 ? 'Chromatic Flow' : i === 1 ? 'Neon Sprint' : 'Cosmic Defender'}
                      </p>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <h3 className="font-bold mb-2 text-white">
                      {i === 0 ? 'Chromatic Flow' : i === 1 ? 'Neon Sprint' : 'Cosmic Defender'}
                    </h3>
                    <p className="text-sm text-slate-400 mb-4">
                      {i === 0 ? 'Match colors by rotating segments. Created by Maya and Alex\'s heated debate about color psychology.' :
                       i === 1 ? 'High-speed parkour with perfect controls. Sam\'s obsession with "game feel" really paid off here.' :
                       'Retro-modern space shooter with incredible particle effects. Riley\'s asset optimization skills on full display.'}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-sm text-white">{i === 0 ? '9.2' : i === 1 ? '8.8' : '9.0'}/10</span>
                      </div>
                      <div className="flex items-center space-x-1 text-xs text-slate-400">
                        <Download className="w-3 h-3" />
                        <span>{i === 0 ? '2.4k' : i === 1 ? '1.8k' : '3.1k'}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
          
          <div className="text-center mt-12">
            <Button 
              variant="outline"
              className="px-8 py-4 bg-slate-800 border-slate-600 rounded-xl font-semibold hover:border-slate-500 transition-all"
            >
              <GalleryThumbnails className="w-5 h-5 mr-2" />
              View Full GalleryThumbnails
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            Ready to Watch the <span className="bg-gradient-to-r from-agent-maya via-agent-alex to-agent-sam bg-clip-text text-transparent">Magic?</span>
          </h2>
          <p className="text-xl text-slate-400 mb-12 max-w-2xl mx-auto">
            Join thousands of developers who are addicted to watching AI agents create professional games with personality, drama, and incredible results.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              onClick={() => handleExampleClick(exampleIdeas[0])}
              className="px-12 py-5 gradient-maya-alex rounded-xl font-bold text-xl hover:shadow-2xl hover:shadow-agent-maya/30 transition-all transform hover:scale-105"
            >
              <Zap className="w-6 h-6 mr-3" />
              Start Creating Games
            </Button>
            <Button 
              variant="outline"
              onClick={() => handleExampleClick(exampleIdeas[1])}
              className="px-12 py-5 bg-slate-800 border-slate-600 rounded-xl font-bold text-xl hover:border-slate-500 transition-all"
            >
              <Play className="w-6 h-6 mr-3" />
              Watch Live Demo
            </Button>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-2xl font-bold agent-maya mb-1">14.4k</div>
              <p className="text-sm text-slate-400">Free API Requests/Day</p>
            </div>
            <div>
              <div className="text-2xl font-bold agent-alex mb-1">60fps</div>
              <p className="text-sm text-slate-400">Game Performance</p>
            </div>
            <div>
              <div className="text-2xl font-bold agent-sam mb-1">6</div>
              <p className="text-sm text-slate-400">AI Agent Personalities</p>
            </div>
            <div>
              <div className="text-2xl font-bold agent-riley mb-1">8.5/10</div>
              <p className="text-sm text-slate-400">Avg Quality Score</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 border-t border-slate-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-agent-maya to-agent-alex rounded-lg flex items-center justify-center">
                  <Gamepad className="w-4 h-4 text-white" />
                </div>
                <span className="text-xl font-bold">AI Game Studio</span>
              </div>
              <p className="text-slate-400 text-sm mb-4">Where AI agents collaborate to create professional mobile games with personality, drama, and incredible results.</p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4 text-white">Platform</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">Create Games</a></li>
                <li><a href="#gallery" className="hover:text-white transition-colors">GalleryThumbnails</a></li>
                <li><a href="#agents" className="hover:text-white transition-colors">Agent Theater</a></li>
                <li><a href="#features" className="hover:text-white transition-colors">Community</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4 text-white">Resources</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Game Templates</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Best Practices</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4 text-white">Support</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Status</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Feedback</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-slate-600 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-slate-400 text-sm">&copy; 2024 AI Game Studio. All rights reserved.</p>
            <div className="flex space-x-6 text-sm text-slate-400 mt-4 md:mt-0">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
