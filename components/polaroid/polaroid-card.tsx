import type { Memory } from "@/types/database";
import { StaticWaveform } from "@/components/waveform/static-waveform";

interface PolaroidCardProps {
  memory: Memory;
  onClick?: () => void;
  rotation?: number;
}

export function PolaroidCard({ memory, onClick, rotation = 0 }: PolaroidCardProps) {
  return (
    <div
      className="bg-polaroid rounded-sm shadow-lg cursor-pointer transition-transform hover:scale-[1.02]"
      style={{ transform: `rotate(${rotation}deg)` }}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      <div className="p-2 pb-0">
        <div className="aspect-square overflow-hidden bg-background-light rounded-sm">
          <img
            src={memory.image_url}
            alt="Memory"
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
      <div className="px-2 py-3 flex items-center justify-center min-h-[48px]">
        <StaticWaveform data={memory.waveform_data} width={160} height={32} />
      </div>
    </div>
  );
}
