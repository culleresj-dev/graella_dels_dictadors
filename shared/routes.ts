import { z } from "zod";
import { insertScoreSchema, scores, leaders, cards } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  gameData: {
    get: {
      method: "GET" as const,
      path: "/api/game-data" as const,
      responses: {
        200: z.object({
          leaders: z.array(z.custom<typeof leaders.$inferSelect>()),
          cards: z.array(z.custom<typeof cards.$inferSelect>()),
        }),
      }
    }
  },
  scores: {
    list: {
      method: "GET" as const,
      path: "/api/scores" as const,
      responses: {
        200: z.array(z.custom<typeof scores.$inferSelect>()),
      }
    },
    create: {
      method: "POST" as const,
      path: "/api/scores" as const,
      input: insertScoreSchema,
      responses: {
        201: z.custom<typeof scores.$inferSelect>(),
        400: errorSchemas.validation,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
