import { Progress } from "@/components/ui/progress";
import { Flame, Clock, Trophy, Target } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ScoreBoardProps {
  score: number;
  level: number;
  timeSeconds: number;
  combo: number;
  cardsTotal: number;
  cardsRemaining: number;
}

export function ScoreBoard({ score, level, timeSeconds, combo, cardsTotal, cardsRemaining }: ScoreBoardProps) {
  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progress = cardsTotal === 0 ? 0 : ((cardsTotal - cardsRemaining) / cardsTotal) * 100;
  const isHot = combo >= 3;

  return (
    <div className="bg-secondary/95 vintage-border p-4 rounded-lg shadow-lg flex flex-col gap-4 relative overflow-hidden">
      <div className="absolute inset-0 paper-texture opacity-40 pointer-events-none"></div>
      
      <div className="flex flex-wrap items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-primary text-primary-foreground px-3 py-1 rounded-sm font-display font-bold tracking-widest text-sm shadow-inner border border-red-900">
            NIVELL {level}
          </div>
          
          <div className="flex items-center gap-2 text-secondary-foreground font-mono">
            <Clock size={16} className="text-muted-foreground" />
            <span className="w-12">{formatTime(timeSeconds)}</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <AnimatePresence mode="popLayout">
            {combo > 1 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.5, y: -20 }}
                className={`flex items-center gap-1 font-bold font-mono ${isHot ? 'text-orange-500' : 'text-yellow-500'}`}
              >
                <Flame size={18} className={isHot ? 'animate-pulse' : ''} />
                <span>x{combo}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-2 text-2xl font-display font-bold text-accent-foreground text-shadow-sm">
            <Trophy size={20} className="text-primary" />
            {score.toString().padStart(4, "0")}
          </div>
        </div>
      </div>

      <div className="space-y-1.5 relative z-10">
        <div className="flex justify-between text-xs text-muted-foreground font-bold uppercase tracking-wider">
          <span>Progrés</span>
          <span>{cardsTotal - cardsRemaining} / {cardsTotal} Targetes</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>
    </div>
  );
}
