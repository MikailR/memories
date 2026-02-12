"use client";

import { useState, useCallback } from "react";
import type { Collection, Memory } from "@/types/database";
import { BrowserHeader } from "@/components/collection/browser-header";
import { MemoryGrid } from "@/components/polaroid/memory-grid";
import { MemoryViewer } from "@/components/viewer/memory-viewer";
import { useToast } from "@/components/ui/toast";
import { shareCollection, deleteMemory } from "./actions";

interface BrowserViewProps {
  collection: Collection;
  memories: Memory[];
}

export function BrowserView({ collection, memories }: BrowserViewProps) {
  const [sharing, setSharing] = useState(false);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const { toast } = useToast();

  async function handleShare() {
    setSharing(true);
    const result = await shareCollection(collection.id);

    if (result.error) {
      toast(result.error, "error");
    } else if (result.shareUrl) {
      const fullUrl = `${window.location.origin}${result.shareUrl}`;
      await navigator.clipboard.writeText(fullUrl);
      toast("Share link copied to clipboard!", "success");
    }
    setSharing(false);
  }

  const handleMemoryClick = useCallback(
    (memoryId: string) => {
      const index = memories.findIndex((m) => m.id === memoryId);
      if (index !== -1) {
        setViewerIndex(index);
      }
    },
    [memories]
  );

  const handleDeleteFromViewer = useCallback(
    async (memoryId: string) => {
      const result = await deleteMemory(memoryId, collection.id);
      if (result.error) {
        toast(result.error, "error");
      } else {
        toast("Memory deleted", "success");
      }
    },
    [collection.id, toast]
  );

  return (
    <>
      <BrowserHeader
        collectionId={collection.id}
        title={collection.title}
        shareToken={collection.share_token}
        onShare={handleShare}
        sharing={sharing}
      />
      <MemoryGrid memories={memories} onMemoryClick={handleMemoryClick} />

      {viewerIndex !== null && (
        <MemoryViewer
          memories={memories}
          initialIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onDelete={handleDeleteFromViewer}
        />
      )}
    </>
  );
}
