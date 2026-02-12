"use client";

import { useRouter } from "next/navigation";
import type { CollectionWithCount } from "@/types/database";
import { CollectionContextMenu } from "./collection-context-menu";

interface CollectionCardProps {
  collection: CollectionWithCount;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  const router = useRouter();

  return (
    <div
      className="bg-card hover:bg-card-hover border border-border rounded-xl p-4 cursor-pointer transition-colors group flex items-center justify-between"
      onClick={() => router.push(`/collections/${collection.id}`)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(`/collections/${collection.id}`);
        }
      }}
    >
      <div className="min-w-0">
        <h3 className="font-display font-semibold text-foreground truncate">
          {collection.title}
        </h3>
        <p className="text-sm text-foreground-muted mt-0.5">
          {collection.memory_count}{" "}
          {collection.memory_count === 1 ? "memory" : "memories"}
        </p>
      </div>
      <CollectionContextMenu collection={collection} />
    </div>
  );
}
