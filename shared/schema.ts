import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const leaders = pgTable("leaders", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  image: text("image").notNull(),
});

export const cards = pgTable("cards", {
  id: serial("id").primaryKey(),
  leaderId: integer("leader_id").notNull(),
  type: text("type").notNull(),
  content: text("content").notNull(),
  level: integer("level").notNull(),
});

export const scores = pgTable("scores", {
  id: serial("id").primaryKey(),
  playerName: text("player_name").notNull(),
  score: integer("score").notNull(),
  accuracy: integer("accuracy").notNull(),
  timeSeconds: integer("time_seconds").notNull(),
});

export const insertLeaderSchema = createInsertSchema(leaders).omit({ id: true });
export const insertCardSchema = createInsertSchema(cards).omit({ id: true });
export const insertScoreSchema = createInsertSchema(scores).omit({ id: true });

export type Leader = typeof leaders.$inferSelect;
export type InsertLeader = z.infer<typeof insertLeaderSchema>;

export type Card = typeof cards.$inferSelect;
export type InsertCard = z.infer<typeof insertCardSchema>;

export type Score = typeof scores.$inferSelect;
export type InsertScore = z.infer<typeof insertScoreSchema>;
