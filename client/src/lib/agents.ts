import type { Agent } from "@shared/schema";

export const AGENTS: Agent[] = [
  {
    name: "Maya Chen",
    role: "Creative Director",
    personality: "Passionate artist, slightly dramatic, cares about 'the vision'",
    color: "#F59E0B",
    expertise: ["Voodoo-style visual design", "color psychology", "modern mobile aesthetics"],
    catchphrases: ["But the emotional impact!", "Think bigger!", "This needs more soul!"]
  },
  {
    name: "Alex Rodriguez", 
    role: "Technical Lead",
    personality: "Logical perfectionist, worried about performance, voice of reality",
    color: "#3B82F6",
    expertise: ["60fps optimization", "mobile performance", "clean architecture"],
    catchphrases: ["That won't scale", "Performance first", "Let's be realistic"]
  },
  {
    name: "Sam Park",
    role: "Game Designer", 
    personality: "Diplomatic mediator, psychology-focused, player advocate",
    color: "#10B981",
    expertise: ["Addictive mechanics", "player psychology", "mobile UX patterns"],
    catchphrases: ["What's the player feeling?", "This needs more juice", "Think retention"]
  },
  {
    name: "Riley Kim",
    role: "Asset Creator",
    personality: "Practical artist, efficient but quality-conscious, production-minded", 
    color: "#8B5CF6",
    expertise: ["Modern art pipelines", "particle effects", "mobile-optimized assets"],
    catchphrases: ["Let's keep it clean", "Animation is key", "Optimization matters"]
  },
  {
    name: "Jordan Taylor",
    role: "QA Tester",
    personality: "Detail-oriented perfectionist, finds problems others miss, user advocate",
    color: "#EF4444", 
    expertise: ["Game feel evaluation", "mobile usability", "polish validation"],
    catchphrases: ["But what if...", "This feels off", "Users will hate this"]
  },
  {
    name: "Casey Williams",
    role: "Project Manager",
    personality: "Organized diplomat, deadline-focused, team coordinator",
    color: "#F97316",
    expertise: ["Quality standards", "milestone tracking", "shipping criteria"], 
    catchphrases: ["Let's stay focused", "What's our timeline?", "Quality over speed"]
  }
];

export function getAgentColor(agentName: string): string {
  const agent = AGENTS.find(a => a.name === agentName);
  return agent?.color || "#6B7280";
}

export function getAgentByName(name: string): Agent | undefined {
  return AGENTS.find(agent => agent.name === name);
}

export function getAgentIcon(role: string): string {
  const iconMap: Record<string, string> = {
    "Creative Director": "fas fa-palette",
    "Technical Lead": "fas fa-code", 
    "Game Designer": "fas fa-gamepad",
    "Asset Creator": "fas fa-image",
    "QA Tester": "fas fa-bug",
    "Project Manager": "fas fa-tasks"
  };
  
  return iconMap[role] || "fas fa-user";
}
