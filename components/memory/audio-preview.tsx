"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";

interface AudioPreviewProps {
  audioBlob: Blob;
  durationSeconds: number;
  onRemove: () => void;
}

export function AudioPreview({
  audioBlob,
  durationSeconds,
  onRemove,
}: AudioPreviewProps) {
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const url = URL.createObjectURL(audioBlob);
    const audio = new Audio(url);
    audioRef.current = audio;

    audio.addEventListener("ended", () => {
      setPlaying(false);
      setCurrentTime(0);
    });

    return () => {
      cancelAnimationFrame(animRef.current!);
      audio.pause();
      URL.revokeObjectURL(url);
    };
  }, [audioBlob]);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      cancelAnimationFrame(animRef.current!);
      setPlaying(false);
    } else {
      audio.play();
      setPlaying(true);
      updateProgress();
    }
  }

  function updateProgress() {
    const audio = audioRef.current;
    if (!audio) return;
    setCurrentTime(audio.currentTime);
    animRef.current = requestAnimationFrame(updateProgress);
  }

  function formatTime(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  }

  return (
    <div className="flex items-center gap-3 bg-card rounded-lg px-4 py-3">
      <button
        onClick={togglePlay}
        className="w-10 h-10 rounded-full bg-waveform flex items-center justify-center shrink-0"
        aria-label={playing ? "Pause" : "Play"}
      >
        {playing ? (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
            <rect x="3" y="2" width="4" height="12" rx="1" />
            <rect x="9" y="2" width="4" height="12" rx="1" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
            <path d="M4 2L14 8L4 14V2Z" />
          </svg>
        )}
      </button>

      <div className="flex-1 flex flex-col gap-1">
        <div className="w-full h-1.5 bg-border rounded-full overflow-hidden">
          <div
            className="h-full bg-waveform rounded-full transition-[width]"
            style={{
              width: `${durationSeconds > 0 ? (currentTime / durationSeconds) * 100 : 0}%`,
            }}
          />
        </div>
        <span className="text-foreground-muted text-xs">
          {formatTime(currentTime)} / {formatTime(durationSeconds)}
        </span>
      </div>

      <button
        onClick={onRemove}
        className="text-foreground-muted hover:text-error text-sm transition-colors"
        aria-label="Remove audio"
      >
        Remove
      </button>
    </div>
  );
}
