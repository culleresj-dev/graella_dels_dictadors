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
        const elements = document.elementsFromPoint(info.point.x, info.point.y);
        const dropZone = elements.find((el) => el.hasAttribute("data-leader-id"));
        
        if (dropZone) {
          const leaderId = Number(dropZone.getAttribute("data-leader-id"));
          onDrop(card, leaderId, info.point.x, info.point.y);
        }
      }}
      whileDrag={{ 
        scale: 1.05, 
        rotate: Math.random() * 4 - 2,
        zIndex: 50 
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
      {card.content.startsWith("http") ? (
        <img src={card.content} alt={card.type} className="w-full h-32 object-contain rounded-sm" />
      ) : (
        <p className="text-sm font-medium font-display leading-relaxed">{card.content}</p>
      )}
    </motion.div>
  );
}
