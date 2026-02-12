interface StaticWaveformProps {
  data: number[] | null;
  width?: number;
  height?: number;
  barColor?: string;
}

export function StaticWaveform({
  data,
  width = 200,
  height = 40,
  barColor = "var(--color-waveform)",
}: StaticWaveformProps) {
  if (!data || data.length === 0) return null;

  const barWidth = width / data.length;
  const gap = barWidth * 0.3;
  const effectiveBarWidth = barWidth - gap;
  const minBarHeight = 2;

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

        return (
          <rect
            key={i}
            x={x}
            y={y}
            width={effectiveBarWidth}
            height={barHeight}
            rx={effectiveBarWidth / 2}
            fill={barColor}
          />
        );
      })}
    </svg>
  );
}
