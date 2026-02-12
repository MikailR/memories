"use client";

import { useState, useCallback } from "react";
import type { Memory } from "@/types/database";
import { MemoryGrid } from "@/components/polaroid/memory-grid";
import { MemoryViewer } from "@/components/viewer/memory-viewer";

interface SharedViewProps {
  title: string;
  memories: Memory[];
}

export function SharedView({ title, memories }: SharedViewProps) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const handleMemoryClick = useCallback(
    (memoryId: string) => {
      const index = memories.findIndex((m) => m.id === memoryId);
      if (index !== -1) {
        setViewerIndex(index);
      }
    },
    [memories]
  );

  return (
    <>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">
          {title}
        </h1>
      </div>
      <MemoryGrid memories={memories} onMemoryClick={handleMemoryClick} />

      {viewerIndex !== null && (
        <MemoryViewer
          memories={memories}
          initialIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
        />
      )}
    </>
  );
}
