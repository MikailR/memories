"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ImageCropStep } from "@/components/memory/image-crop-step";
import { VoiceNoteStep } from "@/components/memory/voice-note-step";
import { useToast } from "@/components/ui/toast";
import { createMemory } from "../actions";
import { analyzeWaveform } from "@/lib/audio/waveform";

type Step = "image" | "voice";

export default function NewMemoryPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("image");
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function handleCropComplete(blob: Blob, preview: string) {
    setCroppedBlob(blob);
    setPreviewUrl(preview);
    setStep("voice");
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

        // Analyze waveform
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
        toast("Memory saved!", "success");
        router.push(`/collections/${params.id}`);
      }
    } catch {
      toast("Failed to save memory. Please try again.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="pb-8">
      <h1 className="font-display text-xl font-bold text-foreground mb-6">
        New Memory
      </h1>

      {step === "image" && (
        <ImageCropStep
          onCropComplete={handleCropComplete}
          onBack={() => router.back()}
        />
      )}

      {step === "voice" && previewUrl && (
        <VoiceNoteStep
          previewUrl={previewUrl}
          onSave={handleSave}
          onBack={() => setStep("image")}
          saving={saving}
        />
      )}
    </div>
  );
}
