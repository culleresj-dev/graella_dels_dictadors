import { useScores } from "@/hooks/use-game-api";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Trophy, ArrowLeft, Loader2, Clock, Target, Flame } from "lucide-react";

export function LeaderboardPage() {
  const { data: scores, isLoading } = useScores();

  return (
    <div className="min-h-screen relative flex flex-col">
      <div className="texture-overlay"></div>
      
      <main className="flex-1 container mx-auto max-w-4xl p-4 md:p-8 flex flex-col relative z-10">
        <div className="mb-8 flex items-center justify-between">
          <Link href="/">
            <Button variant="outline">
              <ArrowLeft className="mr-2 w-4 h-4" /> Menú Principal
            </Button>
          </Link>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3 text-secondary-foreground">
            <Trophy className="text-yellow-500" /> Rànquing d'Exploradors
          </h1>
          <div className="w-[120px]"></div> {/* spacer for centering */}
        </div>

        <div className="bg-secondary/90 vintage-border rounded-lg shadow-xl overflow-hidden relative">
          <div className="absolute inset-0 paper-texture opacity-30 pointer-events-none"></div>
          
          {isLoading ? (
            <div className="p-12 flex justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : scores?.length === 0 ? (
            <div className="p-12 text-center text-muted-foreground font-display text-lg">
              Encara no hi ha cap registre. Sigues el primer!
            </div>
          ) : (
            <div className="overflow-x-auto relative z-10">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-black/20 border-b-2 border-primary/50 text-muted-foreground text-xs uppercase tracking-widest font-bold">
                    <th className="p-4">Pos.</th>
                    <th className="p-4">Nom</th>
                    <th className="p-4 text-right">Puntuació</th>
                    <th className="p-4 text-center">Precisió</th>
                    <th className="p-4 text-center">Temps</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {scores?.sort((a, b) => b.score - a.score).map((score, idx) => (
                    <tr 
                      key={score.id} 
                      className={`border-b border-border/30 hover:bg-black/10 transition-colors ${idx < 3 ? 'bg-primary/5' : ''}`}
                    >
                      <td className="p-4 font-bold text-muted-foreground">
                        {idx === 0 ? <span className="text-yellow-500 text-lg">1</span> :
                         idx === 1 ? <span className="text-gray-400 text-lg">2</span> :
                         idx === 2 ? <span className="text-amber-700 text-lg">3</span> : 
                         idx + 1}
                      </td>
                      <td className="p-4 font-bold font-sans tracking-wide text-secondary-foreground text-lg uppercase">
                        {score.playerName}
                      </td>
                      <td className="p-4 text-right font-bold text-accent-foreground text-xl">
                        {score.score}
                      </td>
                      <td className="p-4 text-center">
                        <div className="inline-flex items-center gap-1 bg-black/20 px-2 py-1 rounded text-sm">
                          <Target size={14} className={score.accuracy >= 80 ? 'text-green-500' : 'text-muted-foreground'} />
                          {score.accuracy}%
                        </div>
                      </td>
                      <td className="p-4 text-center text-muted-foreground">
                        <div className="inline-flex items-center gap-1">
                          <Clock size={14} />
                          {score.timeSeconds}s
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
