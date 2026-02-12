import type { Memory } from "@/types/database";
import { InteractiveWaveform } from "@/components/waveform/interactive-waveform";

interface ViewerPolaroidProps {
  memory: Memory;
  progress: number; // 0–1
}

export function ViewerPolaroid({ memory, progress }: ViewerPolaroidProps) {
  return (
    <div className="bg-polaroid rounded-sm shadow-xl mx-auto max-w-[280px] w-full">
      <div className="p-3 pb-0">
        <div className="aspect-square overflow-hidden bg-background-light rounded-sm">
          <img
            src={memory.image_url}
            alt="Memory"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
      <div className="px-3 py-4 flex items-center justify-center min-h-[56px]">
        {memory.waveform_data ? (
          <InteractiveWaveform
            data={memory.waveform_data}
            progress={progress}
            width={240}
            height={36}
          />
        ) : (
          <p className="text-foreground-muted text-xs text-center">
            No voice note
          </p>
        )}
      </div>
    </div>
  );
}
