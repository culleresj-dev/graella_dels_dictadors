import { db } from "./db";
import { leaders, cards, scores, type InsertScore } from "@shared/schema";
import { desc } from "drizzle-orm";

export interface IStorage {
  getGameData(): Promise<{ leaders: typeof leaders.$inferSelect[], cards: typeof cards.$inferSelect[] }>;
  getScores(): Promise<typeof scores.$inferSelect[]>;
  createScore(score: InsertScore): Promise<typeof scores.$inferSelect>;
}

export class DatabaseStorage implements IStorage {
  async getGameData() {
    const allLeaders = await db.select().from(leaders);
    const allCards = await db.select().from(cards);
    return { leaders: allLeaders, cards: allCards };
  }

  async getScores() {
    return await db.select().from(scores).orderBy(desc(scores.score)).limit(10);
  }

  async createScore(score: InsertScore) {
    const [inserted] = await db.insert(scores).values(score).returning();
    return inserted;
  }
}

export const storage = new DatabaseStorage();
