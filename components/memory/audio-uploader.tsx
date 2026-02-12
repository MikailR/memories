"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";

interface AudioUploaderProps {
  onAudioSelected: (blob: Blob, durationSeconds: number) => void;
}

const MAX_DURATION = 60;
const ACCEPTED_TYPES = ".mp3,.m4a,.wav,.ogg,.webm";

export function AudioUploader({ onAudioSelected }: AudioUploaderProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setLoading(true);
    setFileName(file.name);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const audioContext = new AudioContext();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

      if (audioBuffer.duration > MAX_DURATION) {
        setError(`Audio must be ${MAX_DURATION} seconds or shorter.`);
        setFileName(null);
        setLoading(false);
        return;
      }

      onAudioSelected(file, audioBuffer.duration);
    } catch {
      setError("Could not read audio file. Please try a different file.");
      setFileName(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 py-8">
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_TYPES}
        onChange={handleFileSelect}
        className="hidden"
        aria-label="Select audio file"
      />

      <Button
        variant="secondary"
        onClick={() => fileInputRef.current?.click()}
        loading={loading}
      >
        Choose Audio File
      </Button>

      {fileName && !error && (
        <p className="text-foreground-muted text-sm">{fileName}</p>
      )}

      {error && (
        <p className="text-error text-sm" role="alert">
          {error}
        </p>
      )}

      <p className="text-foreground-muted text-xs">
        Accepted: MP3, M4A, WAV, OGG, WebM (max {MAX_DURATION}s)
      </p>
    </div>
  );
}
