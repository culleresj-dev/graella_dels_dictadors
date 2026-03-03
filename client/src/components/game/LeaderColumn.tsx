import { type Leader } from "@shared/schema";
import { cn } from "@/lib/utils";
import { ShieldAlert } from "lucide-react";

interface LeaderColumnProps {
  leader: Leader;
  stats?: { correct: number; incorrect: number };
}

export function LeaderColumn({ leader, stats }: LeaderColumnProps) {
  return (
    <div
      data-leader-id={leader.id}
      className={cn(
        "flex flex-col items-center p-4 border-t-4 border-t-primary bg-secondary/80 vintage-border rounded-t-lg transition-all duration-300",
        "hover:bg-secondary relative overflow-hidden group min-h-[220px] w-full"
      )}
    >
      <div className="absolute inset-0 paper-texture opacity-30 pointer-events-none"></div>
      
      <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-primary shadow-lg mb-3 bg-muted flex items-center justify-center">
        {leader.image ? (
          <img src={leader.image} alt={leader.name} className="w-full h-full object-cover grayscale contrast-125" />
        ) : (
          <ShieldAlert className="w-8 h-8 text-muted-foreground" />
        )}
      </div>
      
      <h3 className="font-display text-lg text-secondary-foreground text-center font-bold tracking-wider mb-2">
        {leader.name}
      </h3>
      
      <div className="mt-auto flex gap-4 text-xs font-bold font-mono">
        <div className="flex flex-col items-center">
          <span className="text-muted-foreground uppercase text-[10px]">Acerts</span>
          <span className="text-green-500 text-glow-green text-sm">{stats?.correct || 0}</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-muted-foreground uppercase text-[10px]">Errors</span>
          <span className="text-red-500 text-glow-red text-sm">{stats?.incorrect || 0}</span>
        </div>
      </div>
      
      {/* Drop zone highlight overlay shown via CSS when dragging over */}
      <div className="absolute inset-0 bg-primary/0 group-active:bg-primary/10 transition-colors pointer-events-none rounded-t-lg"></div>
    </div>
  );
}
