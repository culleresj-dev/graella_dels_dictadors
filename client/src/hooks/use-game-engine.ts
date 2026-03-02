import { useState, useEffect, useCallback } from "react";
import { type Card, type Leader } from "@shared/schema";
import confetti from "canvas-confetti";

export type GamePhase = "splash" | "playing" | "transition" | "summary";

export interface GameState {
  phase: GamePhase;
  level: number;
  score: number;
  combo: number;
  maxCombo: number;
  correctDrops: number;
  incorrectDrops: number;
  timeSeconds: number;
  cardsInPlay: Card[];
  leaderStats: Record<number, { correct: number; incorrect: number }>;
  lastResult: "correct" | "incorrect" | null;
  shakeCardId: number | null;
  popupPoints: { id: number; value: number; x: number; y: number } | null;
}

export function useGameEngine(allCards: Card[] | undefined, allLeaders: Leader[] | undefined) {
  const [state, setState] = useState<GameState>({
    phase: "splash",
    level: 1,
    score: 0,
    combo: 0,
    maxCombo: 0,
    correctDrops: 0,
    incorrectDrops: 0,
    timeSeconds: 0,
    cardsInPlay: [],
    leaderStats: {},
    lastResult: null,
    shakeCardId: null,
    popupPoints: null,
  });

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (state.phase === "playing") {
      interval = setInterval(() => {
        setState((s) => ({ ...s, timeSeconds: s.timeSeconds + 1 }));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [state.phase]);

  // Check level completion
  useEffect(() => {
    if (state.phase === "playing" && state.cardsInPlay.length === 0) {
      if (state.level < 3) {
        setState((s) => ({ ...s, phase: "transition" }));
      } else {
        triggerSummary();
      }
    }
  }, [state.cardsInPlay.length, state.phase, state.level]);

  const triggerSummary = useCallback(() => {
    setState((s) => {
      const accuracy = s.correctDrops + s.incorrectDrops > 0 
        ? Math.round((s.correctDrops / (s.correctDrops + s.incorrectDrops)) * 100) 
        : 0;
      
      if (accuracy >= 80) {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#8b0000', '#d4af37', '#1a1a1a', '#e8dcc4']
        });
      }
      return { ...s, phase: "summary" };
    });
  }, []);

  const initLevel = useCallback((levelNum: number) => {
    if (!allCards || !allLeaders) return;
    
    // Pick cards matching current level OR randomize from available
    const levelCards = allCards
      .filter((c) => c.level === levelNum)
      // Shuffle
      .sort(() => Math.random() - 0.5);

    setState((s) => ({
      ...s,
      phase: "playing",
      level: levelNum,
      cardsInPlay: levelCards,
      lastResult: null,
    }));
  }, [allCards, allLeaders]);

  const startGame = useCallback(() => {
    setState({
      phase: "playing",
      level: 1,
      score: 0,
      combo: 0,
      maxCombo: 0,
      correctDrops: 0,
      incorrectDrops: 0,
      timeSeconds: 0,
      cardsInPlay: [],
      leaderStats: {},
      lastResult: null,
      shakeCardId: null,
      popupPoints: null,
    });
    initLevel(1);
  }, [initLevel]);

  const nextLevel = useCallback(() => {
    initLevel(state.level + 1);
  }, [state.level, initLevel]);

  const repeatLevel = useCallback(() => {
    initLevel(state.level);
  }, [state.level, initLevel]);

  const handleDrop = useCallback((card: Card, leaderId: number, x: number, y: number) => {
    const isCorrect = card.leaderId === leaderId;

    setState((s) => {
      const newLeaderStats = { ...s.leaderStats };
      if (!newLeaderStats[leaderId]) {
        newLeaderStats[leaderId] = { correct: 0, incorrect: 0 };
      }

      if (isCorrect) {
        newLeaderStats[leaderId].correct += 1;
        const newCombo = s.combo + 1;
        const multiplier = Math.max(1, Math.floor(newCombo / 3));
        const pointsEarned = 10 * multiplier;

        return {
          ...s,
          cardsInPlay: s.cardsInPlay.filter((c) => c.id !== card.id),
          score: s.score + pointsEarned,
          combo: newCombo,
          maxCombo: Math.max(s.maxCombo, newCombo),
          correctDrops: s.correctDrops + 1,
          leaderStats: newLeaderStats,
          lastResult: "correct",
          popupPoints: { id: Date.now(), value: pointsEarned, x, y },
        };
      } else {
        newLeaderStats[leaderId].incorrect += 1;
        return {
          ...s,
          score: Math.max(0, s.score - 5),
          combo: 0,
          incorrectDrops: s.incorrectDrops + 1,
          leaderStats: newLeaderStats,
          lastResult: "incorrect",
          shakeCardId: card.id,
          popupPoints: { id: Date.now(), value: -5, x, y },
        };
      }
    });

    // Clear animations after a delay
    setTimeout(() => {
      setState((s) => ({ ...s, shakeCardId: null, lastResult: null, popupPoints: null }));
    }, 800);
  }, []);

  return {
    state,
    startGame,
    nextLevel,
    repeatLevel,
    handleDrop,
  };
}
