"use client";

import { useState } from "react";
import type { Collection, Memory } from "@/types/database";
import { BrowserHeader } from "@/components/collection/browser-header";
import { MemoryGrid } from "@/components/polaroid/memory-grid";
import { useToast } from "@/components/ui/toast";
import { shareCollection } from "./actions";

interface BrowserViewProps {
  collection: Collection;
  memories: Memory[];
}

export function BrowserView({ collection, memories }: BrowserViewProps) {
  const [sharing, setSharing] = useState(false);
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

  return (
    <>
      <BrowserHeader
        collectionId={collection.id}
        title={collection.title}
        shareToken={collection.share_token}
        onShare={handleShare}
        sharing={sharing}
      />
      <MemoryGrid memories={memories} />
    </>
  );
}
