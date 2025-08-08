import { useEffect, useRef, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getAgentColor, getAgentIcon } from "@/lib/agents";
import { cn } from "@/lib/utils";
import type { AgentMessage } from "@shared/schema";

interface AgentChatProps {
  messages: AgentMessage[];
  typingAgents: string[];
  onRequestResponse?: (agentName: string) => void;
}

export default function AgentChat({ messages, typingAgents, onRequestResponse }: AgentChatProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [hoveredMessage, setHoveredMessage] = useState<string | null>(null);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typingAgents]);

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-slate-600">
        <h3 className="text-lg font-semibold text-white">Agent Theater</h3>
        <div className="flex items-center space-x-2">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-agent-maya rounded-full animate-pulse" />
            <div className="w-2 h-2 bg-agent-alex rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
            <div className="w-2 h-2 bg-agent-sam rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
          </div>
          <span className="text-xs text-slate-400">Agents Active</span>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div ref={scrollRef} className="space-y-4">
          {messages.map((message) => {
            const color = getAgentColor(message.agentName);
            const icon = getAgentIcon(message.agentName.includes('Creative') ? 'Creative Director' : 
                                   message.agentName.includes('Technical') ? 'Technical Lead' :
                                   message.agentName.includes('Game') ? 'Game Designer' :
                                   message.agentName.includes('Asset') ? 'Asset Creator' :
                                   message.agentName.includes('QA') ? 'QA Tester' : 'Project Manager');
            
            return (
              <div 
                key={message.id} 
                className="flex space-x-3 group"
                onMouseEnter={() => setHoveredMessage(message.id)}
                onMouseLeave={() => setHoveredMessage(null)}
              >
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: color }}
                >
                  <i className={cn(icon, "text-white text-xs")} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div 
                    className="rounded-xl p-3 border-l-2 bg-slate-800"
                    style={{ borderLeftColor: color }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center space-x-2">
                        <span 
                          className="text-sm font-medium"
                          style={{ color }}
                        >
                          {message.agentName}
                        </span>
                        <span className="text-xs text-slate-400">
                          {formatTime(message.timestamp)}
                        </span>
                      </div>
                      
                      {hoveredMessage === message.id && onRequestResponse && (
                        <button
                          onClick={() => onRequestResponse(message.agentName)}
                          className="text-xs text-slate-400 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <i className="fas fa-reply" />
                        </button>
                      )}
                    </div>
                    
                    <p className="text-sm text-white leading-relaxed">
                      {message.message}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing indicators */}
          {typingAgents.map((agentName) => {
            const color = getAgentColor(agentName);
            const icon = getAgentIcon(agentName.includes('Creative') ? 'Creative Director' : 
                                   agentName.includes('Technical') ? 'Technical Lead' :
                                   agentName.includes('Game') ? 'Game Designer' :
                                   agentName.includes('Asset') ? 'Asset Creator' :
                                   agentName.includes('QA') ? 'QA Tester' : 'Project Manager');
            
            return (
              <div key={`typing-${agentName}`} className="flex space-x-3">
                <div 
                  className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: color }}
                >
                  <i className={cn(icon, "text-white text-xs")} />
                </div>
                
                <div className="flex-1">
                  <div 
                    className="rounded-xl p-3 border-l-2 bg-slate-800"
                    style={{ borderLeftColor: color }}
                  >
                    <div className="flex items-center space-x-2 mb-1">
                      <span 
                        className="text-sm font-medium"
                        style={{ color }}
                      >
                        {agentName}
                      </span>
                      <span className="text-xs text-slate-400">is typing...</span>
                    </div>
                    
                    <div className="flex space-x-1">
                      <div 
                        className="w-2 h-2 rounded-full animate-bounce"
                        style={{ 
                          backgroundColor: color,
                          animationDelay: '0ms'
                        }}
                      />
                      <div 
                        className="w-2 h-2 rounded-full animate-bounce"
                        style={{ 
                          backgroundColor: color,
                          animationDelay: '150ms'
                        }}
                      />
                      <div 
                        className="w-2 h-2 rounded-full animate-bounce"
                        style={{ 
                          backgroundColor: color,
                          animationDelay: '300ms'
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
