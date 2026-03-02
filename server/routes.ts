import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.gameData.get.path, async (req, res) => {
    try {
      const data = await storage.getGameData();
      res.json(data);
    } catch (err) {
      console.error("Error fetching game data:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.scores.list.path, async (req, res) => {
    try {
      const allScores = await storage.getScores();
      res.json(allScores);
    } catch (err) {
      console.error("Error fetching scores:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.scores.create.path, async (req, res) => {
    try {
      const input = api.scores.create.input.parse(req.body);
      const score = await storage.createScore(input);
      res.status(201).json(score);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
