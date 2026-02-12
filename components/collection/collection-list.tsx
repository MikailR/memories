"use client";

import type { CollectionWithCount } from "@/types/database";
import { CollectionCard } from "./collection-card";

interface CollectionListProps {
  collections: CollectionWithCount[];
}

export function CollectionList({ collections }: CollectionListProps) {
  if (collections.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-foreground-muted text-lg mb-2">
          No collections yet
        </p>
        <p className="text-foreground-muted/60 text-sm">
          Create your first collection to start preserving memories.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {collections.map((collection) => (
        <CollectionCard key={collection.id} collection={collection} />
      ))}
    </div>
  );
}
