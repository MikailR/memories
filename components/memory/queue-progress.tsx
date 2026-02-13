"use client";

interface QueueProgressProps {
  currentIndex: number;
  total: number;
  onSkip: () => void;
}

export function QueueProgress({
  currentIndex,
  total,
  onSkip,
}: QueueProgressProps) {
  return (
    <div className="flex flex-col items-center gap-2 mb-4">
      <p className="text-foreground text-sm font-medium">
        Photo {currentIndex + 1} of {total}
      </p>

      <div className="flex gap-1.5">
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className={`w-2 h-2 rounded-full transition-colors ${
              i < currentIndex
                ? "bg-accent"
                : i === currentIndex
                  ? "bg-foreground"
                  : "bg-foreground-muted/40"
            }`}
            aria-label={
              i < currentIndex
                ? `Photo ${i + 1} completed`
                : i === currentIndex
                  ? `Photo ${i + 1} current`
                  : `Photo ${i + 1} pending`
            }
          />
        ))}
      </div>

      <button
        onClick={onSkip}
        className="text-foreground-muted text-xs hover:text-foreground transition-colors"
      >
        Skip this photo
      </button>
    </div>
  );
}
