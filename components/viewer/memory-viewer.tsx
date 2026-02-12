"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { Memory } from "@/types/database";
import { ViewerHeader } from "./viewer-header";
import { ViewerPolaroid } from "./viewer-polaroid";
import { PolaroidCarousel } from "./polaroid-carousel";
import { Turntable } from "@/components/turntable/turntable";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useAudioPlayback } from "@/hooks/use-audio-playback";
import { useRotationGesture } from "@/hooks/use-rotation-gesture";
import { useDeceleration } from "@/hooks/use-deceleration";
import { angularDeltaToTimeDelta } from "@/lib/gestures/rotation";

interface MemoryViewerProps {
  memories: Memory[];
  initialIndex: number;
  onClose: () => void;
  onDelete?: (memoryId: string) => Promise<void>;
}

export function MemoryViewer({
  memories,
  initialIndex,
  onClose,
  onDelete,
}: MemoryViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [cumulativeRotation, setCumulativeRotation] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(false);
  const [showInstruction, setShowInstruction] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const vinylRef = useRef<HTMLDivElement>(null);
  const autoPlayRafRef = useRef<number>(0);
  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout>>(0 as unknown as ReturnType<typeof setTimeout>);
  const prevIsPlayingRef = useRef(false);
  const INACTIVITY_DELAY = 20_000; // 20 seconds

  const memory = memories[currentIndex];
  const hasVoiceNote = !!memory.voice_note_url;

  const [audioState, audioControls] = useAudioPlayback(
    memory.voice_note_url,
    memory.duration_seconds
  );

  const progress =
    audioState.duration > 0
      ? audioState.currentTime / audioState.duration
      : 0;

  const startInactivityTimer = useCallback(() => {
    clearTimeout(inactivityTimerRef.current);
    inactivityTimerRef.current = setTimeout(() => {
      setShowInstruction(true);
    }, INACTIVITY_DELAY);
  }, []);

  const clearInactivityTimer = useCallback(() => {
    clearTimeout(inactivityTimerRef.current);
  }, []);

  // Auto-play: spin vinyl at constant speed
  const startAutoPlay = useCallback(async () => {
    clearInactivityTimer();
    setShowInstruction(false);
    const success = await audioControls.play();
    if (!success) return; // play was rejected (autoplay policy, etc.)

    setAutoPlaying(true);
    const tick = () => {
      setCumulativeRotation((r) => r + 2); // ~2deg per frame
      autoPlayRafRef.current = requestAnimationFrame(tick);
    };
    autoPlayRafRef.current = requestAnimationFrame(tick);
  }, [audioControls, clearInactivityTimer]);

  const stopAutoPlay = useCallback(() => {
    setAutoPlaying(false);
    cancelAnimationFrame(autoPlayRafRef.current);
    audioControls.pause();
    startInactivityTimer();
  }, [audioControls, startInactivityTimer]);

  const handleVinylTap = useCallback(() => {
    if (!hasVoiceNote) return;
    if (autoPlaying) {
      stopAutoPlay();
    } else {
      startAutoPlay();
    }
  }, [hasVoiceNote, autoPlaying, stopAutoPlay, startAutoPlay]);

  // Gesture rotation → audio scrubbing
  const handleRotate = useCallback(
    (deltaRadians: number) => {
      const degreeDelta = (deltaRadians * 180) / Math.PI;
      setCumulativeRotation((r) => r + degreeDelta);

      const dur = audioState.duration;
      if (dur > 0) {
        const timeDelta = angularDeltaToTimeDelta(deltaRadians, dur);
        audioControls.applyTimeDelta(timeDelta);
      }
    },
    [audioState.duration, audioControls]
  );

  const handleGestureStart = useCallback(() => {
    clearInactivityTimer();
    if (autoPlaying) {
      stopAutoPlay();
    }
    setShowInstruction(false);
    // No audioControls.play() — scrub is silent
  }, [autoPlaying, stopAutoPlay, clearInactivityTimer]);

  // Deceleration after gesture release
  const deceleration = useDeceleration({
    onTick: (delta) => {
      handleRotate(delta);
    },
    onComplete: () => {
      audioControls.pause();
      startInactivityTimer();
    },
  });

  const handleGestureEnd = useCallback(
    (angularVelocity: number) => {
      if (Math.abs(angularVelocity) > 0.0001) {
        deceleration.start(angularVelocity);
      } else {
        audioControls.pause();
        startInactivityTimer();
      }
    },
    [deceleration, audioControls, startInactivityTimer]
  );

  useRotationGesture(vinylRef, {
    onRotate: handleRotate,
    onGestureStart: handleGestureStart,
    onGestureEnd: handleGestureEnd,
    onTap: handleVinylTap,
    enabled: hasVoiceNote,
  });

  // Stop turntable when audio finishes naturally
  useEffect(() => {
    const wasPlaying = prevIsPlayingRef.current;
    prevIsPlayingRef.current = audioState.isPlaying;

    // Audio stopped while we thought we were auto-playing → track ended
    if (wasPlaying && !audioState.isPlaying && autoPlaying) {
      stopAutoPlay();
    }
  }, [audioState.isPlaying, autoPlaying, stopAutoPlay]);

  // Cleanup inactivity timer on unmount
  useEffect(() => {
    return () => {
      clearTimeout(inactivityTimerRef.current);
    };
  }, []);

  // Handle memory navigation
  const handleIndexChange = useCallback(
    (index: number) => {
      // Stop any current playback
      if (autoPlaying) stopAutoPlay();
      deceleration.stop();
      clearInactivityTimer();

      setCurrentIndex(index);
      setCumulativeRotation(0);
      setShowInstruction(true);
    },
    [autoPlaying, stopAutoPlay, deceleration, clearInactivityTimer]
  );

  // Handle delete
  const handleDelete = useCallback(async () => {
    if (!onDelete) return;
    setDeleting(true);
    await onDelete(memory.id);

    if (memories.length <= 1) {
      onClose();
      return;
    }

    // Navigate to next or previous
    const newIndex =
      currentIndex >= memories.length - 1
        ? currentIndex - 1
        : currentIndex;
    setCurrentIndex(newIndex);
    setShowDeleteConfirm(false);
    setDeleting(false);
    setCumulativeRotation(0);
  }, [memory.id, memories.length, currentIndex, onDelete, onClose]);

  return (
    <div
      className="fixed inset-0 z-30 bg-background flex flex-col"
      role="dialog"
      aria-label="Memory viewer"
    >
      <ViewerHeader
        onBack={onClose}
        onDelete={onDelete ? () => setShowDeleteConfirm(true) : undefined}
        currentTime={audioState.currentTime}
        duration={audioState.duration}
        hasVoiceNote={hasVoiceNote}
      />

      {/* Polaroid carousel */}
      <div className="flex-1 flex items-center justify-center px-2 overflow-hidden">
        <PolaroidCarousel
          currentIndex={currentIndex}
          onIndexChange={handleIndexChange}
          itemCount={memories.length}
        >
          {(index) => (
            <ViewerPolaroid
              memory={memories[index]}
              progress={index === currentIndex ? progress : 0}
            />
          )}
        </PolaroidCarousel>
      </div>

      {/* Turntable with instruction overlay */}
      <div className="relative pb-8 pt-2">
        {/* Turntable — blurred when instructions showing */}
        <div
          className="transition-all duration-500"
          style={{
            filter: hasVoiceNote && showInstruction ? "blur(3px)" : "none",
            opacity: hasVoiceNote && showInstruction ? 0.4 : 1,
          }}
        >
          <Turntable
            ref={vinylRef}
            rotation={cumulativeRotation}
            isPlaying={autoPlaying || audioState.isPlaying}
            disabled={!hasVoiceNote}
            onTap={handleVinylTap}
          />
        </div>

        {/* Instruction overlay — interactive when visible so taps work on mobile,
             pointer-events-none when hidden so rotation gestures reach vinyl */}
        {hasVoiceNote && (
          <div
            className={`absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-500 ${
              showInstruction
                ? "opacity-100 cursor-pointer"
                : "opacity-0 pointer-events-none"
            }`}
            onClick={showInstruction ? handleVinylTap : undefined}
          >
            <p className="text-foreground-muted text-xs tracking-wide">
              tap to play / pause
            </p>
            <p className="text-foreground-muted text-[10px] tracking-wide opacity-60 mt-0.5">
              rotate to scrub through
            </p>
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      {onDelete && (
        <Modal
          open={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          title="Delete Memory"
        >
          <p className="text-foreground-muted text-sm mb-6">
            Are you sure you want to delete this memory? This cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDeleteConfirm(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleDelete}
              loading={deleting}
            >
              Delete
            </Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
