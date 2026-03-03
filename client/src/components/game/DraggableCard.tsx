import { motion, useAnimation } from "framer-motion";
import { type Card } from "@shared/schema";
import { cn } from "@/lib/utils";
import { useEffect } from "react";
import { GripVertical } from "lucide-react";

interface DraggableCardProps {
  card: Card;
  onDrop: (card: Card, leaderId: number, x: number, y: number) => void;
  isShaking: boolean;
}

export function DraggableCard({ card, onDrop, isShaking }: DraggableCardProps) {
  const controls = useAnimation();

  useEffect(() => {
    if (isShaking) {
      controls.start({
        x: [-10, 10, -10, 10, 0],
        transition: { duration: 0.4 },
      });
    }
  }, [isShaking, controls]);

  return (
    <motion.div
      drag
      dragSnapToOrigin={true}
      animate={controls}
      onDragEnd={(e, info) => {
        // Detect if dropped over a column
        // info.point is absolute screen coordinates. 
        // We use document.elementsFromPoint to find what's under the cursor.
        const elements = document.elementsFromPoint(info.point.x, info.point.y);
        const dropZone = elements.find((el) => el.hasAttribute("data-leader-id"));
        
        if (dropZone) {
          const leaderId = Number(dropZone.getAttribute("data-leader-id"));
          onDrop(card, leaderId, info.point.x, info.point.y);
        }
      }}
      dragConstraints={{ top: -1000, bottom: 1000, left: -1000, right: 1000 }}
      dragElastic={0.1}
      whileDrag={{ 
        scale: 1.1, 
        rotate: Math.random() * 6 - 3,
        zIndex: 100,
        boxShadow: "0px 10px 20px rgba(0,0,0,0.3)"
      }}
      whileHover={{ y: -2 }}
      className={cn(
        "cursor-grab active:cursor-grabbing w-full max-w-[220px] p-4",
        "bg-card text-card-foreground vintage-border vintage-shadow rounded-sm",
        "flex flex-col gap-2 relative paper-texture transition-colors duration-200",
        isShaking && "border-red-500 bg-red-100"
      )}
    >
      <div className="absolute top-2 right-2 text-muted-foreground/50">
        <GripVertical size={16} />
      </div>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground bg-black/5 px-2 py-0.5 rounded-sm">
          {card.type}
        </span>
      </div>
      {card.content.includes("|") ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium font-display leading-tight">{card.content.split("|")[0]}</p>
          <img src={card.content.split("|")[1]} alt={card.type} className="w-full h-32 object-contain rounded-sm" />
        </div>
      ) : card.content.startsWith("http") ? (
        <img src={card.content} alt={card.type} className="w-full h-32 object-contain rounded-sm" />
      ) : (
        <p className="text-sm font-medium font-display leading-relaxed">{card.content}</p>
      )}
    </motion.div>
  );
}
