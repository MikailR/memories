"use client";

import { useState, useRef, useCallback } from "react";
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
  onDelete: (memoryId: string) => Promise<void>;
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

  const memory = memories[currentIndex];
  const hasVoiceNote = !!memory.voice_note_url;
  const duration = memory.duration_seconds ?? 0;

  const [audioState, audioControls] = useAudioPlayback(
    memory.voice_note_url
  );

  const progress =
    audioState.duration > 0
      ? audioState.currentTime / audioState.duration
      : 0;

  // Auto-play: spin vinyl at constant speed
  const startAutoPlay = useCallback(() => {
    setAutoPlaying(true);
    setShowInstruction(false);
    audioControls.play();

    const tick = () => {
      setCumulativeRotation((r) => r + 2); // ~2deg per frame
      autoPlayRafRef.current = requestAnimationFrame(tick);
    };
    autoPlayRafRef.current = requestAnimationFrame(tick);
  }, [audioControls]);

  const stopAutoPlay = useCallback(() => {
    setAutoPlaying(false);
    cancelAnimationFrame(autoPlayRafRef.current);
    audioControls.pause();
  }, [audioControls]);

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

      if (duration > 0) {
        const timeDelta = angularDeltaToTimeDelta(deltaRadians, duration);
        audioControls.applyTimeDelta(timeDelta);
      }
    },
    [duration, audioControls]
  );

  const handleGestureStart = useCallback(() => {
    if (autoPlaying) {
      stopAutoPlay();
    }
    setShowInstruction(false);
  }, [autoPlaying, stopAutoPlay]);

  // Deceleration after gesture release
  const deceleration = useDeceleration({
    onTick: (delta) => {
      handleRotate(delta);
    },
    onComplete: () => {
      audioControls.pause();
    },
  });

  const handleGestureEnd = useCallback(
    (angularVelocity: number) => {
      if (Math.abs(angularVelocity) > 0.0001) {
        deceleration.start(angularVelocity);
      } else {
        audioControls.pause();
      }
    },
    [deceleration, audioControls]
  );

  useRotationGesture(vinylRef, {
    onRotate: handleRotate,
    onGestureStart: handleGestureStart,
    onGestureEnd: handleGestureEnd,
    enabled: hasVoiceNote,
  });

  // Handle memory navigation
  const handleIndexChange = useCallback(
    (index: number) => {
      // Stop any current playback
      if (autoPlaying) stopAutoPlay();
      deceleration.stop();

      setCurrentIndex(index);
      setCumulativeRotation(0);
      setShowInstruction(true);
    },
    [autoPlaying, stopAutoPlay, deceleration]
  );

  // Handle delete
  const handleDelete = useCallback(async () => {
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
        onDelete={() => setShowDeleteConfirm(true)}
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

      {/* Instruction text */}
      {hasVoiceNote && showInstruction && (
        <p className="text-center text-foreground-muted text-xs mb-2 animate-pulse">
          turn clockwise to hear the memory
        </p>
      )}

      {/* Turntable */}
      <div className="pb-8 pt-2">
        <Turntable
          ref={vinylRef}
          rotation={cumulativeRotation}
          isPlaying={autoPlaying || audioState.isPlaying}
          disabled={!hasVoiceNote}
          onTap={handleVinylTap}
        />
      </div>

      {/* Delete confirmation modal */}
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
    </div>
  );
}
