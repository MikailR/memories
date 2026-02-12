import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockUpload, mockRemove, mockGetPublicUrl, mockStorage } = vi.hoisted(
  () => {
    const mockUpload = vi.fn().mockResolvedValue({ error: null });
    const mockRemove = vi.fn().mockResolvedValue({ error: null });
    const mockGetPublicUrl = vi.fn().mockReturnValue({
      data: { publicUrl: "https://storage.test/public/file.webp" },
    });
    const mockStorage = {
      from: vi.fn().mockReturnValue({
        upload: mockUpload,
        getPublicUrl: mockGetPublicUrl,
        remove: mockRemove,
      }),
    };
    return { mockUpload, mockRemove, mockGetPublicUrl, mockStorage };
  }
);

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    storage: mockStorage,
  }),
}));

import {
  uploadImage,
  uploadVoiceNote,
  deleteMemoryFiles,
} from "@/lib/supabase/storage";

describe("Storage utilities", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpload.mockResolvedValue({ error: null });
    mockGetPublicUrl.mockReturnValue({
      data: { publicUrl: "https://storage.test/public/file.webp" },
    });
    mockStorage.from.mockReturnValue({
      upload: mockUpload,
      getPublicUrl: mockGetPublicUrl,
      remove: mockRemove,
    });
  });

  describe("uploadImage", () => {
    it("uploads to the correct path and returns public URL", async () => {
      const file = new File(["test"], "photo.webp", { type: "image/webp" });
      const url = await uploadImage(file, "user-1", "col-1", "mem-1");

      expect(mockStorage.from).toHaveBeenCalledWith("images");
      expect(mockUpload).toHaveBeenCalledWith(
        "user-1/col-1/mem-1.webp",
        file,
        { contentType: "image/webp", upsert: true }
      );
      expect(url).toBe("https://storage.test/public/file.webp");
    });

    it("throws on upload error", async () => {
      mockUpload.mockResolvedValueOnce({
        error: { message: "Storage full" },
      });

      const file = new File(["test"], "photo.webp", { type: "image/webp" });

      await expect(
        uploadImage(file, "user-1", "col-1", "mem-1")
      ).rejects.toThrow("Image upload failed: Storage full");
    });
  });

  describe("uploadVoiceNote", () => {
    it("uploads to the correct path and returns public URL", async () => {
      const blob = new Blob(["audio"], { type: "audio/webm" });
      const url = await uploadVoiceNote(blob, "user-1", "col-1", "mem-1");

      expect(mockStorage.from).toHaveBeenCalledWith("voice-notes");
      expect(mockUpload).toHaveBeenCalledWith(
        "user-1/col-1/mem-1.webm",
        blob,
        { contentType: "audio/webm", upsert: true }
      );
      expect(url).toBe("https://storage.test/public/file.webp");
    });

    it("throws on upload error", async () => {
      mockUpload.mockResolvedValueOnce({
        error: { message: "Too large" },
      });

      const blob = new Blob(["audio"], { type: "audio/webm" });

      await expect(
        uploadVoiceNote(blob, "user-1", "col-1", "mem-1")
      ).rejects.toThrow("Voice note upload failed: Too large");
    });
  });

  describe("deleteMemoryFiles", () => {
    it("removes both image and voice note files", async () => {
      await deleteMemoryFiles("user-1", "col-1", "mem-1");

      expect(mockStorage.from).toHaveBeenCalledWith("images");
      expect(mockStorage.from).toHaveBeenCalledWith("voice-notes");
      expect(mockRemove).toHaveBeenCalledWith(["user-1/col-1/mem-1.webp"]);
      expect(mockRemove).toHaveBeenCalledWith(["user-1/col-1/mem-1.webm"]);
    });
  });
});
