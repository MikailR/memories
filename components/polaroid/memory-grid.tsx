import type { Memory } from "@/types/database";
import { PolaroidCard } from "@/components/polaroid/polaroid-card";

interface MemoryGridProps {
  memories: Memory[];
  onMemoryClick?: (id: string) => void;
}

/**
 * Deterministic pseudo-random rotation for each card based on memory ID.
 * Returns a value between -3 and 3 degrees.
 */
function getRotation(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  // Map to -3 to 3 range
  return ((hash % 7) - 3) * (hash % 2 === 0 ? 1 : -1);
}

export function MemoryGrid({ memories, onMemoryClick }: MemoryGridProps) {
  if (memories.length === 0) {
    return (
      <p className="text-center text-foreground-muted py-12 text-sm">
        No memories yet
      </p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-6">
      {memories.map((memory) => (
        <PolaroidCard
          key={memory.id}
          memory={memory}
          rotation={getRotation(memory.id)}
          onClick={onMemoryClick ? () => onMemoryClick(memory.id) : undefined}
        />
      ))}
    </div>
  );
}
