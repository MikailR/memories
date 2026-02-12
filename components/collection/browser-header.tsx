"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

interface BrowserHeaderProps {
  collectionId: string;
  title: string;
  shareToken: string | null;
  onShare: () => void;
  sharing?: boolean;
}

export function BrowserHeader({
  collectionId,
  title,
  shareToken,
  onShare,
  sharing = false,
}: BrowserHeaderProps) {
  return (
    <div className="mb-6">
      <Link
        href="/collections"
        className="text-foreground-muted hover:text-foreground text-sm inline-flex items-center gap-1 mb-4 transition-colors"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M10 12L6 8L10 4" />
        </svg>
        Back
      </Link>

      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-foreground truncate">
          {title}
        </h1>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={onShare}
            loading={sharing}
            aria-label={shareToken ? "Manage sharing" : "Share collection"}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mr-1"
            >
              <path d="M4 8V14H12V8" />
              <path d="M8 2V10" />
              <path d="M5 5L8 2L11 5" />
            </svg>
            Share
          </Button>

          <Link href={`/collections/${collectionId}/new`}>
            <Button size="sm" aria-label="New memory">
              + New memory
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
