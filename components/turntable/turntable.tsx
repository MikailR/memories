import { forwardRef } from "react";

interface TurntableProps {
  rotation: number; // cumulative degrees
  isPlaying: boolean;
  disabled?: boolean;
  onTap?: () => void;
}

export const Turntable = forwardRef<HTMLDivElement, TurntableProps>(
  function Turntable({ rotation, isPlaying, disabled = false, onTap }, ref) {
    const tonearmRotation = isPlaying ? 20 : 0;

    return (
      <div
        className={`relative mx-auto ${disabled ? "opacity-40" : ""}`}
        style={{ width: 220, height: 220 }}
        aria-label="Turntable"
      >
        {/* Platter base */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle, #1a1a1a 0%, #111 70%, #0a0a0a 100%)",
            boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
          }}
        />

        {/* Vinyl record */}
        <div
          ref={ref}
          className="absolute rounded-full cursor-pointer"
          style={{
            inset: 10,
            background: `
              radial-gradient(circle, #333 0%, #333 8%, transparent 8.5%),
              radial-gradient(circle, transparent 28%, rgba(40,40,40,0.3) 28.5%, transparent 29%),
              radial-gradient(circle, transparent 38%, rgba(40,40,40,0.3) 38.5%, transparent 39%),
              radial-gradient(circle, transparent 48%, rgba(40,40,40,0.3) 48.5%, transparent 49%),
              radial-gradient(circle, transparent 58%, rgba(40,40,40,0.3) 58.5%, transparent 59%),
              radial-gradient(circle, transparent 68%, rgba(40,40,40,0.3) 68.5%, transparent 69%),
              radial-gradient(circle, transparent 78%, rgba(40,40,40,0.3) 78.5%, transparent 79%),
              linear-gradient(135deg, #1a1a1a, #0d0d0d)
            `,
            transform: `rotate(${rotation}deg)`,
            willChange: "transform",
          }}
          role={disabled ? undefined : "button"}
          tabIndex={disabled ? -1 : 0}
          aria-label="Vinyl record"
          onKeyDown={
            !disabled && onTap
              ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onTap();
                  }
                }
              : undefined
          }
        >
          {/* Center label */}
          <div
            className="absolute rounded-full"
            style={{
              top: "50%",
              left: "50%",
              width: 40,
              height: 40,
              transform: "translate(-50%, -50%)",
              background:
                "radial-gradient(circle, var(--color-waveform) 0%, var(--color-accent) 100%)",
            }}
            aria-hidden="true"
          />

          {/* Spindle hole */}
          <div
            className="absolute rounded-full bg-background"
            style={{
              top: "50%",
              left: "50%",
              width: 6,
              height: 6,
              transform: "translate(-50%, -50%)",
            }}
            aria-hidden="true"
          />

          {/* Rotation marker */}
          <div
            className="absolute rounded-full"
            style={{
              width: 5,
              height: 5,
              top: "12%",
              left: "50%",
              transform: "translateX(-50%)",
              background: "var(--color-waveform)",
              boxShadow: "0 0 4px var(--color-waveform)",
            }}
            aria-hidden="true"
            data-testid="rotation-marker"
          />
        </div>

        {/* Tonearm */}
        <div
          className="absolute"
          style={{
            top: 8,
            right: 8,
            width: 80,
            height: 80,
            transformOrigin: "calc(100% - 8px) 8px",
            transform: `rotate(${tonearmRotation}deg)`,
            transition: "transform 0.5s ease-in-out",
          }}
          aria-label={isPlaying ? "Tonearm playing" : "Tonearm resting"}
        >
          {/* Arm pivot */}
          <svg width="80" height="80" viewBox="0 0 80 80">
            {/* Pivot point */}
            <circle cx="72" cy="8" r="5" fill="#444" />
            {/* Arm */}
            <line
              x1="72"
              y1="8"
              x2="10"
              y2="65"
              stroke="#555"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Headshell */}
            <rect
              x="4"
              y="62"
              width="14"
              height="6"
              rx="1"
              fill="#666"
              transform="rotate(-40, 10, 65)"
            />
            {/* Cartridge */}
            <rect
              x="0"
              y="68"
              width="8"
              height="4"
              rx="1"
              fill="#888"
              transform="rotate(-40, 4, 70)"
            />
          </svg>
        </div>
      </div>
    );
  }
);
