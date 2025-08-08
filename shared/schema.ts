import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  studioLevel: integer("studio_level").default(1),
  totalGamesCreated: integer("total_games_created").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const games = pgTable("games", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  gameData: jsonb("game_data").notNull(),
  qualityScore: integer("quality_score").default(0),
  isPublic: boolean("is_public").default(true),
  downloadCount: integer("download_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const agentConversations = pgTable("agent_conversations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  gameId: varchar("game_id").references(() => games.id),
  agentName: text("agent_name").notNull(),
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const agentRelationships = pgTable("agent_relationships", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  agent1: text("agent1").notNull(),
  agent2: text("agent2").notNull(),
  relationshipScore: integer("relationship_score").default(50), // 0-100
  lastInteraction: timestamp("last_interaction").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertGameSchema = createInsertSchema(games).pick({
  title: true,
  description: true,
  gameData: true,
  qualityScore: true,
  isPublic: true,
});

export const gameCreationRequestSchema = z.object({
  gameIdea: z.string().min(10, "Please provide a more detailed game description").max(500, "Game idea too long"),
});

export const insertConversationSchema = createInsertSchema(agentConversations).pick({
  gameId: true,
  agentName: true,
  message: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertGame = z.infer<typeof insertGameSchema>;
export type GameCreationRequest = z.infer<typeof gameCreationRequestSchema>;
export type Game = typeof games.$inferSelect;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type AgentConversation = typeof agentConversations.$inferSelect;
export type AgentRelationship = typeof agentRelationships.$inferSelect;

// Agent types
export interface Agent {
  name: string;
  role: string;
  personality: string;
  color: string;
  expertise: string[];
  catchphrases: string[];
}

export interface GameGenerationRequest {
  gameIdea: string;
  userId?: string;
}

export interface AgentMessage {
  id: string;
  agentName: string;
  message: string;
  timestamp: number;
  isTyping?: boolean;
}
