import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type InsertScore } from "@shared/schema";

export function useGameData() {
  return useQuery({
    queryKey: [api.gameData.get.path],
    queryFn: async () => {
      const res = await fetch(api.gameData.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("No s'han pogut carregar les dades del joc");
      const data = await res.json();
      return api.gameData.get.responses[200].parse(data);
    },
  });
}

export function useScores() {
  return useQuery({
    queryKey: [api.scores.list.path],
    queryFn: async () => {
      const res = await fetch(api.scores.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("No s'han pogut carregar les puntuacions");
      const data = await res.json();
      return api.scores.list.responses[200].parse(data);
    },
  });
}

export function useCreateScore() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: InsertScore) => {
      const validated = api.scores.create.input.parse(data);
      const res = await fetch(api.scores.create.path, {
        method: api.scores.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.scores.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Error en desar la puntuació");
      }
      return api.scores.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.scores.list.path] });
    },
  });
}
