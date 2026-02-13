export type QueueItemStatus = "pending" | "cropping" | "voice" | "saving" | "done" | "skipped";

export interface QueueItem {
  id: string;
  file: File;
  status: QueueItemStatus;
  croppedBlob?: Blob;
  previewUrl?: string;
}
