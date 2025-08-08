import { type User, type InsertUser, type Game, type InsertGame, type AgentConversation, type InsertConversation, type AgentRelationship } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStats(userId: string, gamesCreated: number): Promise<void>;

  // Game operations
  createGame(game: Omit<InsertGame, 'gameIdea'> & { userId?: string }): Promise<Game>;
  getGame(id: string): Promise<Game | undefined>;
  getGames(limit?: number, offset?: number): Promise<Game[]>;
  getUserGames(userId: string): Promise<Game[]>;
  updateGameStats(gameId: string, downloads: number): Promise<void>;

  // Agent conversation operations
  saveConversation(conversation: InsertConversation): Promise<AgentConversation>;
  getConversations(gameId: string): Promise<AgentConversation[]>;

  // Agent relationship operations
  getAgentRelationship(agent1: string, agent2: string): Promise<AgentRelationship | undefined>;
  updateAgentRelationship(agent1: string, agent2: string, scoreChange: number): Promise<void>;
  getAllAgentRelationships(): Promise<AgentRelationship[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private games: Map<string, Game>;
  private conversations: Map<string, AgentConversation>;
  private relationships: Map<string, AgentRelationship>;

  constructor() {
    this.users = new Map();
    this.games = new Map();
    this.conversations = new Map();
    this.relationships = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      studioLevel: 1,
      totalGamesCreated: 0,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserStats(userId: string, gamesCreated: number): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.totalGamesCreated = gamesCreated;
      user.studioLevel = Math.floor(gamesCreated / 5) + 1;
      this.users.set(userId, user);
    }
  }

  async createGame(gameData: Omit<InsertGame, 'gameIdea'> & { userId?: string }): Promise<Game> {
    const id = randomUUID();
    const game: Game = {
      ...gameData,
      id,
      userId: gameData.userId || null,
      downloadCount: 0,
      createdAt: new Date(),
    };
    this.games.set(id, game);
    return game;
  }

  async getGame(id: string): Promise<Game | undefined> {
    return this.games.get(id);
  }

  async getGames(limit: number = 50, offset: number = 0): Promise<Game[]> {
    const allGames = Array.from(this.games.values())
      .filter(game => game.isPublic)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(offset, offset + limit);
    return allGames;
  }

  async getUserGames(userId: string): Promise<Game[]> {
    return Array.from(this.games.values())
      .filter(game => game.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async updateGameStats(gameId: string, downloads: number): Promise<void> {
    const game = this.games.get(gameId);
    if (game) {
      game.downloadCount = downloads;
      this.games.set(gameId, game);
    }
  }

  async saveConversation(conversation: InsertConversation): Promise<AgentConversation> {
    const id = randomUUID();
    const conv: AgentConversation = {
      ...conversation,
      id,
      gameId: conversation.gameId || null,
      timestamp: new Date(),
    };
    this.conversations.set(id, conv);
    return conv;
  }

  async getConversations(gameId: string): Promise<AgentConversation[]> {
    return Array.from(this.conversations.values())
      .filter(conv => conv.gameId === gameId)
      .sort((a, b) => (a.timestamp?.getTime() || 0) - (b.timestamp?.getTime() || 0));
  }

  async getAgentRelationship(agent1: string, agent2: string): Promise<AgentRelationship | undefined> {
    const key1 = `${agent1}-${agent2}`;
    const key2 = `${agent2}-${agent1}`;
    return this.relationships.get(key1) || this.relationships.get(key2);
  }

  async updateAgentRelationship(agent1: string, agent2: string, scoreChange: number): Promise<void> {
    const key = `${agent1}-${agent2}`;
    let relationship = this.relationships.get(key);
    
    if (!relationship) {
      relationship = {
        id: randomUUID(),
        agent1,
        agent2,
        relationshipScore: 50,
        lastInteraction: new Date(),
      };
    }

    relationship.relationshipScore = Math.max(0, Math.min(100, (relationship.relationshipScore || 50) + scoreChange));
    relationship.lastInteraction = new Date();
    this.relationships.set(key, relationship);
  }

  async getAllAgentRelationships(): Promise<AgentRelationship[]> {
    return Array.from(this.relationships.values());
  }
}

export const storage = new MemStorage();
