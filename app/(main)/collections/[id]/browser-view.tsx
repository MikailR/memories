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

  async function copyOrShare(url: string) {
    // Try clipboard first (works on desktop within user gesture)
    try {
      await navigator.clipboard.writeText(url);
      toast("Share link copied to clipboard!", "success");
      return;
    } catch {
      // Clipboard failed (mobile — user gesture expired after async server action)
    }

    // Fall back to Web Share API (native mobile share sheet)
    if (navigator.share) {
      try {
        await navigator.share({ title: collection.title, url });
        // Don't toast on success — the share sheet itself is the confirmation
        return;
      } catch (err) {
        // AbortError = user cancelled the share sheet, not a real error
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }

    // Both failed — show the URL in a toast for manual copy
    toast(url, "info");
  }

  async function handleShare() {
    setSharing(true);
    const result = await shareCollection(collection.id);

    if (result.error) {
      toast(result.error, "error");
    } else if (result.shareUrl) {
      const fullUrl = `${window.location.origin}${result.shareUrl}`;
      await copyOrShare(fullUrl);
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
