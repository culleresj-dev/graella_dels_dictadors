import { useGameEngine } from "@/hooks/use-game-engine";
import { useGameData, useCreateScore } from "@/hooks/use-game-api";
import { DraggableCard } from "@/components/game/DraggableCard";
import { LeaderColumn } from "@/components/game/LeaderColumn";
import { ScoreBoard } from "@/components/game/ScoreBoard";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldAlert, Loader2, Play, RotateCcw, Save, Trophy, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";

export function GamePage() {
  const { data, isLoading, error } = useGameData();
  const { state, startGame, nextLevel, repeatLevel, handleDrop } = useGameEngine(data?.cards, data?.leaders);
  const createScore = useCreateScore();
  const [playerName, setPlayerName] = useState("");
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-primary">
          <Loader2 className="w-12 h-12 animate-spin" />
          <p className="font-display tracking-widest text-lg animate-pulse">Desxifrant documents històrics...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-secondary p-8 vintage-border rounded-lg max-w-md text-center">
          <ShieldAlert className="w-16 h-16 text-destructive mx-auto mb-4" />
          <h2 className="text-xl font-display mb-2 text-secondary-foreground">Error de Connexió</h2>
          <p className="text-muted-foreground mb-6">No s'han pogut recuperar els arxius del joc.</p>
          <Button onClick={() => window.location.reload()} variant="outline">Tornar a provar</Button>
        </div>
      </div>
    );
  }

  const handleSaveScore = () => {
    if (!playerName.trim()) return;
    const accuracy = state.correctDrops + state.incorrectDrops > 0 
      ? Math.round((state.correctDrops / (state.correctDrops + state.incorrectDrops)) * 100) 
      : 0;

    createScore.mutate({
      playerName: playerName.trim(),
      score: state.score,
      accuracy,
      timeSeconds: state.timeSeconds,
    }, {
      onSuccess: () => {
        setLocation('/leaderboard');
      }
    });
  };

  const totalLevelCards = data.cards.filter(c => c.level === state.level).length;

  return (
    <div className="min-h-screen relative flex flex-col">
      <div className="texture-overlay"></div>
      
      {/* BACKGROUND DECORATION */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-5">
        <div className="absolute top-10 left-10 text-[20rem] font-display text-white mix-blend-overlay">1930</div>
        <div className="absolute bottom-10 right-10 text-[15rem] font-display text-white mix-blend-overlay rotate-12">EUROPA</div>
      </div>

      <main className="flex-1 container mx-auto max-w-6xl p-4 md:p-6 flex flex-col relative z-10">
        
        {/* SPLASH SCREEN */}
        {state.phase === "splash" && (
          <div className="m-auto max-w-3xl bg-secondary/95 vintage-border p-8 md:p-12 rounded-lg shadow-2xl relative">
            <div className="absolute inset-0 paper-texture opacity-30 pointer-events-none"></div>
            <div className="relative z-10 flex flex-col items-center text-center gap-6">
              <ShieldAlert className="w-20 h-20 text-primary mb-2" />
              <h1 className="text-4xl md:text-5xl font-display font-bold text-secondary-foreground mb-2">
                Europa als Anys 30
              </h1>
              <h2 className="text-xl text-primary font-bold tracking-widest uppercase">L'ascens dels totalitarismes</h2>
              
              <div className="bg-background/80 p-6 rounded border border-border mt-4 text-left space-y-4 shadow-inner">
                <p className="text-muted-foreground leading-relaxed">
                  L'Europa d'entreguerres va ser testimoni de l'enfonsament de les democràcies i l'aparició de règims totalitaris i autoritaris que van portar el món al desastre.
                </p>
                <p className="text-muted-foreground leading-relaxed font-bold border-l-4 border-primary pl-4">
                  Advertència: Aquest joc té una finalitat purament educativa per comprendre la història i prevenir que es repeteixin els errors del passat.
                </p>
                <p className="text-sm text-muted-foreground italic">
                  Instruccions: Arrossega cada concepte, llei o esdeveniment al líder històric corresponent. Combina encerts per guanyar més punts!
                </p>
              </div>

              <div className="flex gap-4 mt-6">
                <Button size="lg" onClick={startGame} className="text-lg px-10 py-6 animate-pulse hover:animate-none">
                  <Play className="mr-2 h-6 w-6" /> Començar l'Exploració
                </Button>
                <Link href="/leaderboard">
                  <Button variant="outline" size="lg" className="text-lg py-6">
                    <Trophy className="mr-2 h-6 w-6" /> Rànquing
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* PLAYING STATE */}
        {state.phase === "playing" && (
          <div className="flex-1 flex flex-col gap-6">
            <ScoreBoard 
              score={state.score} 
              level={state.level} 
              timeSeconds={state.timeSeconds}
              combo={state.combo}
              cardsTotal={totalLevelCards}
              cardsRemaining={state.cardsInPlay.length}
            />

            {/* POPUP POINTS ANIMATION */}
            <AnimatePresence>
              {state.popupPoints && (
                <motion.div
                  initial={{ opacity: 1, y: 0, scale: 0.5 }}
                  animate={{ opacity: 0, y: -100, scale: 1.5 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className={`fixed font-display font-bold text-3xl z-50 pointer-events-none drop-shadow-xl ${
                    state.popupPoints.value > 0 ? 'text-green-500 text-glow-green' : 'text-red-500 text-glow-red'
                  }`}
                  style={{ left: state.popupPoints.x - 20, top: state.popupPoints.y - 40 }}
                >
                  {state.popupPoints.value > 0 ? `+${state.popupPoints.value}` : state.popupPoints.value}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex-1 relative min-h-[300px] bg-black/10 rounded-xl border-2 border-dashed border-border/50 flex flex-wrap items-center justify-center p-8 gap-4 overflow-visible">
              <AnimatePresence>
                {state.cardsInPlay.map((card, i) => (
                  <motion.div 
                    key={card.id}
                    initial={{ opacity: 0, scale: 0.5, y: -50 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                    transition={{ delay: i * 0.05 }}
                    className="relative z-20"
                  >
                    <DraggableCard 
                      card={card} 
                      onDrop={handleDrop} 
                      isShaking={state.shakeCardId === card.id}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {state.cardsInPlay.length === 0 && (
                <div className="text-muted-foreground font-display text-xl opacity-50 flex items-center gap-2">
                  <ShieldAlert /> Fitxers classificats amb èxit
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-auto">
              {data.leaders.map((leader) => (
                <LeaderColumn 
                  key={leader.id} 
                  leader={leader} 
                  stats={state.leaderStats[leader.id]} 
                />
              ))}
            </div>
          </div>
        )}

        {/* TRANSITION SCREEN */}
        {state.phase === "transition" && (
          <div className="m-auto bg-secondary vintage-border p-12 rounded-lg text-center shadow-2xl relative max-w-lg w-full">
            <div className="absolute inset-0 paper-texture opacity-30 pointer-events-none"></div>
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="relative z-10 flex flex-col items-center gap-6"
            >
              <Trophy className="w-24 h-24 text-yellow-500 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]" />
              <h2 className="text-3xl font-display font-bold text-secondary-foreground">Molt bé!</h2>
              <p className="text-muted-foreground text-lg">Has superat el Nivell {state.level} amb èxit.</p>
              
              <div className="w-full bg-background p-4 rounded-md shadow-inner flex justify-between font-mono mb-4">
                <span>Punts actuals:</span>
                <span className="font-bold text-primary">{state.score}</span>
              </div>
              
              <Button size="lg" onClick={nextLevel} className="w-full text-lg">
                Següent Nivell <ChevronRight className="ml-2" />
              </Button>
            </motion.div>
          </div>
        )}

        {/* SUMMARY SCREEN */}
        {state.phase === "summary" && (
          <div className="m-auto bg-secondary vintage-border p-8 md:p-12 rounded-lg shadow-2xl relative max-w-2xl w-full">
            <div className="absolute inset-0 paper-texture opacity-30 pointer-events-none"></div>
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="relative z-10 flex flex-col items-center gap-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-4xl font-display font-bold text-primary uppercase tracking-widest border-b-2 border-primary/30 pb-4 inline-block">
                  Resultats de l'Avaluació
                </h2>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                <div className="bg-background p-4 rounded text-center border border-border shadow-inner">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Puntuació</p>
                  <p className="text-2xl font-bold font-mono text-accent-foreground">{state.score}</p>
                </div>
                <div className="bg-background p-4 rounded text-center border border-border shadow-inner">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Precisió</p>
                  <p className="text-2xl font-bold font-mono text-blue-500">
                    {state.correctDrops + state.incorrectDrops > 0 
                      ? Math.round((state.correctDrops / (state.correctDrops + state.incorrectDrops)) * 100) 
                      : 0}%
                  </p>
                </div>
                <div className="bg-background p-4 rounded text-center border border-border shadow-inner">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Temps</p>
                  <p className="text-2xl font-bold font-mono text-secondary-foreground">{state.timeSeconds}s</p>
                </div>
                <div className="bg-background p-4 rounded text-center border border-border shadow-inner">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Max Ratxa</p>
                  <p className="text-2xl font-bold font-mono text-orange-500">x{state.maxCombo}</p>
                </div>
              </div>

              <div className="w-full bg-background p-6 rounded-md border border-border">
                <h3 className="font-display text-lg mb-4 border-b border-border/50 pb-2">Desglòs per Líder</h3>
                <div className="space-y-3">
                  {data.leaders.map(leader => {
                    const stats = state.leaderStats[leader.id] || { correct: 0, incorrect: 0 };
                    return (
                      <div key={leader.id} className="flex items-center justify-between text-sm">
                        <span className="font-bold">{leader.name}</span>
                        <div className="flex gap-4 font-mono">
                          <span className="text-green-500">{stats.correct} ✓</span>
                          <span className="text-red-500">{stats.incorrect} ✗</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* SAVE SCORE FORM */}
              <div className="w-full flex gap-3">
                <input
                  type="text"
                  placeholder="Introdueix el teu nom..."
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  className="flex-1 bg-background border-2 border-border rounded-md px-4 py-3 text-foreground focus:outline-none focus:border-primary font-mono"
                  maxLength={20}
                />
                <Button 
                  onClick={handleSaveScore} 
                  disabled={!playerName.trim() || createScore.isPending}
                  className="w-32"
                >
                  {createScore.isPending ? <Loader2 className="animate-spin" /> : <><Save className="mr-2 w-4 h-4" /> Desar</>}
                </Button>
              </div>

              <div className="flex gap-4 w-full">
                <Button variant="outline" className="flex-1" onClick={repeatLevel}>
                  <RotateCcw className="mr-2 w-4 h-4" /> Repetir Nivell
                </Button>
                <Button variant="secondary" className="flex-1" onClick={startGame}>
                  <Play className="mr-2 w-4 h-4" /> Tornar a Jugar
                </Button>
              </div>

            </motion.div>
          </div>
        )}

      </main>
    </div>
  );
}
