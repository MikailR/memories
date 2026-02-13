"use client";

import { useState } from "react";
import { VoiceRecorder } from "@/components/memory/voice-recorder";
import { AudioUploader } from "@/components/memory/audio-uploader";
import { AudioPreview } from "@/components/memory/audio-preview";
import { Button } from "@/components/ui/button";

interface VoiceNoteStepProps {
  previewUrl: string;
  onSave: (voiceBlob: Blob | null, durationSeconds: number | null) => void;
  onBack: () => void;
  saving?: boolean;
  saveButtonLabel?: string;
}

type Tab = "record" | "upload";

export function VoiceNoteStep({
  previewUrl,
  onSave,
  onBack,
  saving = false,
  saveButtonLabel,
}: VoiceNoteStepProps) {
  const [tab, setTab] = useState<Tab>("record");
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [duration, setDuration] = useState<number | null>(null);

  function handleAudioReady(blob: Blob, durationSeconds: number) {
    setAudioBlob(blob);
    setDuration(durationSeconds);
  }

  function handleRemoveAudio() {
    setAudioBlob(null);
    setDuration(null);
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Polaroid preview */}
      <div className="flex justify-center">
        <div className="bg-polaroid rounded-sm shadow-lg p-2 w-48">
          <div className="aspect-square overflow-hidden rounded-sm">
            <img
              src={previewUrl}
              alt="Cropped preview"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Audio section */}
      {audioBlob ? (
        <AudioPreview
          audioBlob={audioBlob}
          durationSeconds={duration ?? 0}
          onRemove={handleRemoveAudio}
        />
      ) : (
        <>
          {/* Tabs */}
          <div className="flex border-b border-border">
            <button
              onClick={() => setTab("record")}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                tab === "record"
                  ? "text-foreground border-b-2 border-accent"
                  : "text-foreground-muted"
              }`}
              role="tab"
              aria-selected={tab === "record"}
            >
              Record
            </button>
            <button
              onClick={() => setTab("upload")}
              className={`flex-1 py-2 text-sm font-medium transition-colors ${
                tab === "upload"
                  ? "text-foreground border-b-2 border-accent"
                  : "text-foreground-muted"
              }`}
              role="tab"
              aria-selected={tab === "upload"}
            >
              Upload
            </button>
          </div>

          {tab === "record" ? (
            <VoiceRecorder onRecordingComplete={handleAudioReady} />
          ) : (
            <AudioUploader onAudioSelected={handleAudioReady} />
          )}
        </>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-2 px-4">
        <Button
          onClick={() => onSave(audioBlob, duration)}
          loading={saving}
        >
          {saveButtonLabel
            ? saveButtonLabel
            : audioBlob
              ? "Save Memory"
              : "Save without voice note"}
        </Button>
        <Button variant="ghost" size="sm" onClick={onBack}>
          Back
        </Button>
      </div>
    </div>
  );
}
