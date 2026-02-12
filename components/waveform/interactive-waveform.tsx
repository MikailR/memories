interface InteractiveWaveformProps {
  data: number[] | null;
  progress: number; // 0–1, fraction of playback completed
  width?: number;
  height?: number;
  activeColor?: string;
  inactiveColor?: string;
}

export function InteractiveWaveform({
  data,
  progress,
  width = 200,
  height = 40,
  activeColor = "var(--color-waveform)",
  inactiveColor = "var(--color-waveform-light)",
}: InteractiveWaveformProps) {
  if (!data || data.length === 0) return null;

  const barWidth = width / data.length;
  const gap = barWidth * 0.3;
  const effectiveBarWidth = barWidth - gap;
  const minBarHeight = 2;
  const playheadIndex = Math.floor(progress * data.length);
  const playheadX = progress * width;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-label="Audio waveform"
      role="img"
    >
      {data.map((amplitude, i) => {
        const barHeight = Math.max(amplitude * height, minBarHeight);
        const x = i * barWidth + gap / 2;
        const y = (height - barHeight) / 2;
        const isActive = i < playheadIndex;

        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={effectiveBarWidth}
            height={barHeight}
            rx={effectiveBarWidth / 2}
            fill={isActive ? activeColor : inactiveColor}
            data-testid={`bar-${i}`}
          />
        );
      })}
      {/* Playhead line */}
      {progress > 0 && progress < 1 && (
        <line
          x1={playheadX}
          y1={0}
          x2={playheadX}
          y2={height}
          stroke={activeColor}
          strokeWidth={1.5}
          data-testid="playhead"
        />
      )}
    </svg>
  );
}
