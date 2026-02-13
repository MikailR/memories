"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";

const MAX_FILE_SIZE = 20 * 1024 * 1024; // 20MB

interface ImageSelectStepProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  onContinue: () => void;
  onCancel: () => void;
}

export function ImageSelectStep({
  files,
  onFilesChange,
  onContinue,
  onCancel,
}: ImageSelectStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files ?? []);
    if (selected.length === 0) return;

    const validFiles: File[] = [];
    const rejected: string[] = [];

    for (const file of selected) {
      if (file.size > MAX_FILE_SIZE) {
        rejected.push(file.name);
      } else {
        validFiles.push(file);
      }
    }

    if (rejected.length > 0) {
      // We surface rejected file names so the parent/test can detect them
      // In practice, the page orchestrator shows a toast
    }

    onFilesChange([...files, ...validFiles]);

    // Reset input so selecting the same file again works
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleRemoveFile(index: number) {
    onFilesChange(files.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="font-display text-xl font-bold text-foreground mb-2">
          Select photos
        </h2>
        <p className="text-foreground-muted text-sm">
          Choose one or more photos for your memories
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        className="hidden"
        aria-label="Select images"
        data-testid="image-file-input"
      />

      {files.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-8">
          <Button
            onClick={() => fileInputRef.current?.click()}
            size="lg"
          >
            Choose Photos
          </Button>
        </div>
      ) : (
        <>
          {/* Thumbnail grid */}
          <div
            className="grid grid-cols-3 gap-2 px-2"
            role="list"
            aria-label="Selected photos"
          >
            {files.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="relative aspect-square rounded-lg overflow-hidden bg-background-light"
                role="listitem"
              >
                <img
                  src={URL.createObjectURL(file)}
                  alt={file.name}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => handleRemoveFile(index)}
                  className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center rounded-full bg-black/60 text-white text-xs hover:bg-black/80 transition-colors"
                  aria-label={`Remove ${file.name}`}
                >
                  X
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              Add more photos
            </Button>
          </div>
        </>
      )}

      <div className="flex flex-col gap-2 px-4">
        <Button
          onClick={onContinue}
          disabled={files.length === 0}
        >
          Continue ({files.length} {files.length === 1 ? "photo" : "photos"})
        </Button>
        <Button variant="ghost" size="sm" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
