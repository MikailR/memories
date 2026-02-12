interface ViewerHeaderProps {
  onBack: () => void;
  onDelete?: () => void;
  currentTime?: number;
  duration?: number;
  hasVoiceNote: boolean;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function ViewerHeader({
  onBack,
  onDelete,
  currentTime = 0,
  duration = 0,
  hasVoiceNote,
}: ViewerHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      {/* Back button */}
      <button
        onClick={onBack}
        aria-label="Back to collection"
        className="text-foreground-muted hover:text-foreground transition-colors p-2 -ml-2"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M15 18L9 12L15 6" />
        </svg>
      </button>

      {/* Time indicator */}
      {hasVoiceNote && (
        <div
          className="text-foreground-muted text-sm font-mono"
          aria-label="Playback time"
        >
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      )}

      {/* Delete button or spacer */}
      {onDelete ? (
        <button
          onClick={onDelete}
          aria-label="Delete memory"
          className="text-foreground-muted hover:text-error transition-colors p-2 -mr-2"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 6H21" />
            <path d="M8 6V4C8 3.45 8.45 3 9 3H15C15.55 3 16 3.45 16 4V6" />
            <path d="M5 6V20C5 21.1 5.9 22 7 22H17C18.1 22 19 21.1 19 20V6" />
            <path d="M10 11V17" />
            <path d="M14 11V17" />
          </svg>
        </button>
      ) : (
        <div className="w-9" />
      )}
    </div>
  );
}
