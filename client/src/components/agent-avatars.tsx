import { getAgentColor, getAgentIcon } from "@/lib/agents";
import { cn } from "@/lib/utils";

interface AgentAvatarsProps {
  agents: Array<{
    name: string;
    role: string;
    isActive?: boolean;
    isTyping?: boolean;
  }>;
  onAgentClick?: (agentName: string) => void;
}

export default function AgentAvatars({ agents, onAgentClick }: AgentAvatarsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {agents.map((agent, index) => {
        const color = getAgentColor(agent.name);
        const icon = getAgentIcon(agent.role);
        
        return (
          <div
            key={agent.name}
            className={cn(
              "bg-slate-800 rounded-xl p-4 border transition-all group cursor-pointer",
              agent.isActive 
                ? "border-opacity-100 shadow-lg" 
                : "border-slate-600 hover:border-opacity-50",
              "hover:scale-105"
            )}
            style={{
              borderColor: agent.isActive ? color : undefined,
              boxShadow: agent.isActive ? `0 4px 20px ${color}25` : undefined
            }}
            onClick={() => onAgentClick?.(agent.name)}
          >
            <div 
              className="w-12 h-12 rounded-full flex items-center justify-center mb-3 mx-auto group-hover:scale-110 transition-transform relative"
              style={{ backgroundColor: color }}
            >
              <i className={cn(icon, "text-white")} />
              
              {agent.isTyping && (
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-800 flex items-center justify-center">
                  <div className="flex space-x-0.5">
                    <div 
                      className="w-1 h-1 rounded-full animate-bounce"
                      style={{ backgroundColor: color, animationDelay: '0ms' }}
                    />
                    <div 
                      className="w-1 h-1 rounded-full animate-bounce"
                      style={{ backgroundColor: color, animationDelay: '150ms' }}
                    />
                    <div 
                      className="w-1 h-1 rounded-full animate-bounce"
                      style={{ backgroundColor: color, animationDelay: '300ms' }}
                    />
                  </div>
                </div>
              )}
            </div>
            
            <h3 className="font-semibold text-sm mb-1 text-center text-white">
              {agent.name.split(' ')[0]}
            </h3>
            <p className="text-xs text-slate-400 text-center">
              {agent.role}
            </p>
          </div>
        );
      })}
    </div>
  );
}
