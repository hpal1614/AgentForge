import { useEffect, useRef, useState } from "react";
import { GamePreviewEngine, GAME_TEMPLATES } from "@/lib/game-engine";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface GamePreviewProps {
  gameData?: any;
  isBuilding?: boolean;
  buildProgress?: number;
  onPlayGame?: () => void;
  onDownloadGame?: () => void;
}

export default function GamePreview({ 
  gameData, 
  isBuilding = false,
  buildProgress = 0,
  onPlayGame,
  onDownloadGame
}: GamePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GamePreviewEngine | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState(GAME_TEMPLATES[0]);

  useEffect(() => {
    if (containerRef.current) {
      if (!engineRef.current) {
        engineRef.current = new GamePreviewEngine();
      }
      
      engineRef.current.initializePreview(containerRef.current, selectedTemplate);
    }

    return () => {
      if (engineRef.current) {
        engineRef.current.cleanup();
      }
    };
  }, [selectedTemplate]);

  useEffect(() => {
    if (engineRef.current && buildProgress > 0) {
      engineRef.current.updateGameProgress(buildProgress);
    }
  }, [buildProgress]);

  const qualityScore = gameData?.qualityScore || 0;
  const fps = isBuilding ? Math.floor(30 + (buildProgress / 100) * 30) : 60;

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-slate-600">
        <h3 className="text-lg font-semibold text-white">Live Game Construction</h3>
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${fps >= 60 ? 'bg-green-500' : fps >= 30 ? 'bg-yellow-500' : 'bg-red-500'}`} />
            <span className="text-slate-400">{fps} FPS</span>
          </div>
          {qualityScore > 0 && (
            <div className="flex items-center space-x-2">
              <i className="fas fa-star text-yellow-500" />
              <span className="text-slate-400">{qualityScore}/10 Quality</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 p-4 space-y-4">
        {/* Game Template Selector */}
        <div className="flex space-x-2 overflow-x-auto">
          {GAME_TEMPLATES.map((template) => (
            <button
              key={template.id}
              onClick={() => setSelectedTemplate(template)}
              className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                selectedTemplate.id === template.id
                  ? 'bg-agent-maya text-white'
                  : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              {template.name}
            </button>
          ))}
        </div>

        {/* Game Canvas */}
        <div className="relative bg-slate-900 rounded-xl border border-slate-600 aspect-video flex items-center justify-center overflow-hidden">
          <div ref={containerRef} className="w-full h-full" />
          
          {isBuilding && (
            <div className="absolute inset-0 bg-slate-900/80 flex items-center justify-center">
              <div className="text-center">
                <div className="animate-spin w-8 h-8 border-2 border-agent-maya border-t-transparent rounded-full mx-auto mb-4" />
                <p className="text-slate-400 text-sm mb-2">🔧 Agents building "{selectedTemplate.name}"...</p>
                <div className="flex justify-center">
                  <div className="flex space-x-1">
                    <div className="w-1 h-1 bg-agent-maya rounded-full animate-pulse" />
                    <div className="w-1 h-1 bg-agent-alex rounded-full animate-pulse" style={{ animationDelay: '200ms' }} />
                    <div className="w-1 h-1 bg-agent-sam rounded-full animate-pulse" style={{ animationDelay: '400ms' }} />
                    <div className="w-1 h-1 bg-agent-riley rounded-full animate-pulse" style={{ animationDelay: '600ms' }} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Game Info */}
        <div className="bg-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-white">{selectedTemplate.name}</h4>
            <div className="flex items-center space-x-2 text-xs text-slate-400">
              <span>Difficulty: {selectedTemplate.difficulty}/10</span>
            </div>
          </div>
          
          <p className="text-sm text-slate-400">
            {selectedTemplate.description}
          </p>
          
          <div className="flex flex-wrap gap-2">
            {selectedTemplate.mechanics.map((mechanic, index) => (
              <span 
                key={index}
                className="px-2 py-1 bg-slate-700 rounded-md text-xs text-slate-300"
              >
                {mechanic}
              </span>
            ))}
          </div>

          {buildProgress > 0 && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Build Progress</span>
                <span className="text-slate-400">{Math.round(buildProgress)}%</span>
              </div>
              <Progress value={buildProgress} className="h-2" />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
          <Button 
            onClick={onPlayGame}
            disabled={isBuilding || buildProgress < 100}
            className="flex-1 bg-gradient-to-r from-agent-maya to-agent-alex hover:shadow-lg transition-all"
          >
            <i className="fas fa-play mr-2" />
            {isBuilding ? 'Building...' : 'Play Game'}
          </Button>
          
          <Button 
            variant="outline"
            onClick={onDownloadGame}
            disabled={isBuilding || buildProgress < 100}
            className="flex-1 border-slate-600 text-white hover:bg-slate-800"
          >
            <i className="fas fa-download mr-2" />
            Download
          </Button>
        </div>
      </div>
    </div>
  );
}
