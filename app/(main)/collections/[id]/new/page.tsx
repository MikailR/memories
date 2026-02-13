"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ImageSelectStep } from "@/components/memory/image-select-step";
import { ImageCropStep } from "@/components/memory/image-crop-step";
import { VoiceNoteStep } from "@/components/memory/voice-note-step";
import { QueueProgress } from "@/components/memory/queue-progress";
import { useToast } from "@/components/ui/toast";
import { createMemory } from "../actions";
import { analyzeWaveform } from "@/lib/audio/waveform";
import type { QueueItem } from "./types";

type Step = "select" | "crop" | "voice";

export default function NewMemoryPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("select");
  const [files, setFiles] = useState<File[]>([]);
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [currentImageSrc, setCurrentImageSrc] = useState<string | null>(null);
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const savedCountRef = useRef(0);
  const objectUrlsRef = useRef<string[]>([]);

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function handleFilesChange(newFiles: File[]) {
    setFiles(newFiles);
  }

  const loadImageForIndex = useCallback((items: QueueItem[], index: number) => {
    const item = items[index];
    if (!item) return;

    const reader = new FileReader();
    reader.onload = () => {
      setCurrentImageSrc(reader.result as string);
    };
    reader.readAsDataURL(item.file);
  }, []);

  function handleContinue() {
    const items: QueueItem[] = files.map((file, i) => ({
      id: `queue-${i}`,
      file,
      status: "pending" as const,
    }));
    setQueue(items);
    setCurrentIndex(0);
    setCroppedBlob(null);
    setPreviewUrl(null);
    setStep("crop");
    loadImageForIndex(items, 0);
  }

  function handleCropComplete(blob: Blob, preview: string) {
    setCroppedBlob(blob);
    setPreviewUrl(preview);
    objectUrlsRef.current.push(preview);
    setStep("voice");
  }

  function advanceToNext(items: QueueItem[], fromIndex: number) {
    // Find next pending item after fromIndex
    for (let i = fromIndex + 1; i < items.length; i++) {
      if (items[i].status === "pending") {
        setCurrentIndex(i);
        setCroppedBlob(null);
        setPreviewUrl(null);
        setCurrentImageSrc(null);
        setStep("crop");
        loadImageForIndex(items, i);
        return;
      }
    }
    // No more pending items — finish
    finishQueue();
  }

  function handleSkip() {
    const updated = queue.map((item, i) =>
      i === currentIndex ? { ...item, status: "skipped" as const } : item
    );
    setQueue(updated);
    advanceToNext(updated, currentIndex);
  }

  async function handleSave(
    voiceBlob: Blob | null,
    durationSeconds: number | null
  ) {
    if (!croppedBlob) return;

    setSaving(true);
    try {
      const formData = new FormData();
      formData.set("collectionId", params.id);
      formData.set(
        "image",
        new File([croppedBlob], "photo.webp", { type: "image/webp" })
      );

      if (voiceBlob) {
        formData.set("voiceNote", voiceBlob);

        const arrayBuffer = await voiceBlob.arrayBuffer();
        const waveformData = await analyzeWaveform(arrayBuffer);
        if (waveformData.length > 0) {
          formData.set("waveformData", JSON.stringify(waveformData));
        }

        if (durationSeconds) {
          formData.set("durationSeconds", durationSeconds.toString());
        }
      }

      const result = await createMemory(formData);

      if (result.error) {
        toast(result.error, "error");
      } else {
        savedCountRef.current += 1;
        const updated = queue.map((item, i) =>
          i === currentIndex ? { ...item, status: "done" as const } : item
        );
        setQueue(updated);
        advanceToNext(updated, currentIndex);
      }
    } catch {
      toast("Failed to save memory. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  function finishQueue() {
    const count = savedCountRef.current;
    if (count > 0) {
      toast(
        count === 1
          ? "1 memory saved!"
          : `${count} memories saved!`,
        "success"
      );
    }
    router.push(`/collections/${params.id}`);
  }

  // Count pending items for progress display
  const activeItems = queue.filter(
    (item) => item.status !== "skipped"
  );
  const activeIndex = activeItems.findIndex(
    (_, i) => activeItems[i] === queue[currentIndex]
  );

  return (
    <div className="pb-8">
      <h1 className="font-display text-xl font-bold text-foreground mb-6">
        New Memory
      </h1>

      {step === "select" && (
        <ImageSelectStep
          files={files}
          onFilesChange={handleFilesChange}
          onContinue={handleContinue}
          onCancel={() => router.back()}
        />
      )}

      {step === "crop" && currentImageSrc && (
        <>
          {queue.length > 1 && (
            <QueueProgress
              currentIndex={activeIndex >= 0 ? activeIndex : 0}
              total={activeItems.length}
              onSkip={handleSkip}
            />
          )}
          <ImageCropStep
            initialImageSrc={currentImageSrc}
            onCropComplete={handleCropComplete}
            onBack={() => setStep("select")}
          />
        </>
      )}

      {step === "voice" && previewUrl && (
        <>
          {queue.length > 1 && (
            <QueueProgress
              currentIndex={activeIndex >= 0 ? activeIndex : 0}
              total={activeItems.length}
              onSkip={handleSkip}
            />
          )}
          <VoiceNoteStep
            previewUrl={previewUrl}
            onSave={handleSave}
            onBack={() => {
              setStep("crop");
              loadImageForIndex(queue, currentIndex);
            }}
            saving={saving}
            saveButtonLabel={
              queue.length > 1 && currentIndex < queue.length - 1
                ? "Save & Next"
                : undefined
            }
          />
        </>
      )}
    </div>
  );
}
