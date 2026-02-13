"use client";

import { useState, useCallback, useRef } from "react";
import Cropper from "react-easy-crop";
import type { Area } from "@/lib/image/crop";
import { getCroppedImg } from "@/lib/image/crop";
import { Button } from "@/components/ui/button";

interface ImageCropStepProps {
  onCropComplete: (croppedBlob: Blob, previewUrl: string) => void;
  onBack?: () => void;
  initialImageSrc?: string;
}

export function ImageCropStep({ onCropComplete, onBack, initialImageSrc }: ImageCropStepProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(initialImageSrc ?? null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);
  const [cropping, setCropping] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setImageSrc(reader.result as string);
    reader.readAsDataURL(file);
  }

  const handleCropChange = useCallback(
    (_: unknown, croppedAreaPixels: Area) => {
      setCroppedArea(croppedAreaPixels);
    },
    []
  );

  async function handleConfirmCrop() {
    if (!imageSrc || !croppedArea) return;
    setCropping(true);
    try {
      const blob = await getCroppedImg(imageSrc, croppedArea);
      const previewUrl = URL.createObjectURL(blob);
      onCropComplete(blob, previewUrl);
    } catch {
      // Fallback: use original image
    } finally {
      setCropping(false);
    }
  }

  if (!imageSrc) {
    return (
      <div className="flex flex-col items-center gap-6 py-12">
        <div className="text-center">
          <h2 className="font-display text-xl font-bold text-foreground mb-2">
            Add a photo
          </h2>
          <p className="text-foreground-muted text-sm">
            Take a photo or choose from your gallery
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
          aria-label="Select image"
        />

        <Button onClick={() => fileInputRef.current?.click()} size="lg">
          Choose Photo
        </Button>

        {onBack && (
          <Button variant="ghost" size="sm" onClick={onBack}>
            Cancel
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="relative w-full aspect-square bg-background-light rounded-lg overflow-hidden">
        <Cropper
          image={imageSrc}
          crop={crop}
          zoom={zoom}
          aspect={1}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={handleCropChange}
        />
      </div>

      <div className="flex items-center gap-2 px-4">
        <span className="text-foreground-muted text-xs">Zoom</span>
        <input
          type="range"
          min={1}
          max={3}
          step={0.1}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="flex-1 accent-accent"
          aria-label="Zoom"
        />
      </div>

      <div className="flex gap-2 px-4">
        {!initialImageSrc && (
          <Button
            variant="ghost"
            className="flex-1"
            onClick={() => setImageSrc(null)}
          >
            Change Photo
          </Button>
        )}
        {initialImageSrc && onBack && (
          <Button
            variant="ghost"
            className="flex-1"
            onClick={onBack}
          >
            Back
          </Button>
        )}
        <Button
          className="flex-1"
          onClick={handleConfirmCrop}
          loading={cropping}
        >
          Confirm Crop
        </Button>
      </div>
    </div>
  );
}
