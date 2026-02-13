import { describe, it, expect, vi, beforeEach } from "vitest";
import { mockUser } from "@/__tests__/helpers/supabase-mock";

const mockRevalidatePath = vi.fn();
vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => mockRevalidatePath(...args),
}));

const { mockQueryBuilder, mockAuth, mockStorage } = vi.hoisted(() => {
  const mockQueryBuilder = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: { id: "col-1" }, error: null }),
  };

  const mockAuth = {
    getUser: vi.fn().mockResolvedValue({
      data: { user: { id: "user-123", email: "test@example.com" } },
      error: null,
    }),
  };

  const mockStorage = {
    from: vi.fn().mockReturnValue({
      upload: vi.fn().mockResolvedValue({ error: null }),
      getPublicUrl: vi.fn().mockReturnValue({
        data: { publicUrl: "https://storage.test/public/file.webp" },
      }),
      remove: vi.fn().mockResolvedValue({ error: null }),
    }),
  };

  return { mockQueryBuilder, mockAuth, mockStorage };
});

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: mockAuth,
    from: vi.fn().mockReturnValue(mockQueryBuilder),
    storage: mockStorage,
  }),
}));

vi.mock("@/lib/supabase/storage", () => ({
  uploadImage: vi
    .fn()
    .mockResolvedValue("https://storage.test/images/photo.webp"),
  uploadVoiceNote: vi
    .fn()
    .mockResolvedValue("https://storage.test/voice-notes/voice.webm"),
  deleteMemoryFiles: vi.fn().mockResolvedValue(undefined),
}));

import {
  createMemory,
  deleteMemory,
  shareCollection,
  revokeShare,
} from "@/app/(main)/collections/[id]/actions";

describe("Memory server actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.getUser.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    });
    mockQueryBuilder.single.mockResolvedValue({
      data: { id: "col-1" },
      error: null,
    });
    // Default: insert succeeds
    mockQueryBuilder.eq.mockReturnValue(mockQueryBuilder);
    mockQueryBuilder.insert.mockResolvedValue({ error: null });
    mockQueryBuilder.update.mockReturnValue(mockQueryBuilder);
    mockQueryBuilder.delete.mockReturnValue(mockQueryBuilder);

    vi.stubGlobal("crypto", {
      randomUUID: vi.fn().mockReturnValue("generated-uuid"),
    });
  });

  describe("createMemory", () => {
    function buildFormData(overrides: Record<string, string | Blob> = {}) {
      const fd = new FormData();
      fd.set("collectionId", "col-1");
      fd.set(
        "image",
        new File(["img"], "photo.webp", { type: "image/webp" })
      );
      for (const [k, v] of Object.entries(overrides)) {
        fd.set(k, v);
      }
      return fd;
    }

    it("returns error when collectionId is missing", async () => {
      const fd = new FormData();
      fd.set("image", new File(["img"], "photo.webp", { type: "image/webp" }));
      const result = await createMemory(fd);
      expect(result.error).toBe("Collection ID is required.");
    });

    it("returns error when image is missing", async () => {
      const fd = new FormData();
      fd.set("collectionId", "col-1");
      const result = await createMemory(fd);
      expect(result.error).toBe("An image is required.");
    });

    it("returns error when image exceeds 20MB", async () => {
      const largeContent = new Uint8Array(20 * 1024 * 1024 + 1);
      const fd = new FormData();
      fd.set("collectionId", "col-1");
      fd.set(
        "image",
        new File([largeContent], "big.webp", { type: "image/webp" })
      );
      const result = await createMemory(fd);
      expect(result.error).toBe("Image must be under 20MB.");
    });

    it("accepts image just under 20MB", async () => {
      const content = new Uint8Array(20 * 1024 * 1024 - 1);
      const fd = new FormData();
      fd.set("collectionId", "col-1");
      fd.set(
        "image",
        new File([content], "photo.webp", { type: "image/webp" })
      );

      mockQueryBuilder.single
        .mockResolvedValueOnce({ data: { id: "col-1" }, error: null })
        .mockResolvedValueOnce({ data: null, error: { code: "PGRST116" } });
      mockQueryBuilder.insert.mockResolvedValueOnce({ error: null });

      const result = await createMemory(fd);
      expect(result.error).toBeNull();
    });

    it("returns error when user is not authenticated", async () => {
      mockAuth.getUser.mockResolvedValueOnce({
        data: { user: null },
        error: null,
      });

      const fd = buildFormData();
      const result = await createMemory(fd);
      expect(result.error).toBe("You must be signed in.");
    });

    it("creates memory successfully with image only", async () => {
      // Mock the sort_order query to return null (no existing memories)
      mockQueryBuilder.single
        .mockResolvedValueOnce({ data: { id: "col-1" }, error: null }) // collection check
        .mockResolvedValueOnce({ data: null, error: { code: "PGRST116" } }); // no existing memories

      mockQueryBuilder.insert.mockResolvedValueOnce({ error: null });

      const fd = buildFormData();
      const result = await createMemory(fd);

      expect(result.error).toBeNull();
      expect(result.memoryId).toBeDefined();
    });

    it("creates memory with voice note and waveform", async () => {
      mockQueryBuilder.single
        .mockResolvedValueOnce({ data: { id: "col-1" }, error: null })
        .mockResolvedValueOnce({ data: { sort_order: 3 }, error: null });

      mockQueryBuilder.insert.mockResolvedValueOnce({ error: null });

      const fd = buildFormData({
        voiceNote: new Blob(["audio"], { type: "audio/webm" }),
        waveformData: JSON.stringify([0.1, 0.5, 0.9]),
        durationSeconds: "15.5",
      });

      const result = await createMemory(fd);
      expect(result.error).toBeNull();
    });

    it("revalidates the collection path on success", async () => {
      mockQueryBuilder.single
        .mockResolvedValueOnce({ data: { id: "col-1" }, error: null })
        .mockResolvedValueOnce({ data: null, error: { code: "PGRST116" } });

      mockQueryBuilder.insert.mockResolvedValueOnce({ error: null });

      const fd = buildFormData();
      await createMemory(fd);

      expect(mockRevalidatePath).toHaveBeenCalledWith("/collections/col-1");
    });
  });

  describe("deleteMemory", () => {
    it("deletes memory and revalidates path", async () => {
      mockQueryBuilder.eq.mockResolvedValueOnce({ error: null });

      const result = await deleteMemory("mem-1", "col-1");
      expect(result.error).toBeNull();
      expect(mockRevalidatePath).toHaveBeenCalledWith("/collections/col-1");
    });

    it("returns error when not authenticated", async () => {
      mockAuth.getUser.mockResolvedValueOnce({
        data: { user: null },
        error: null,
      });

      const result = await deleteMemory("mem-1", "col-1");
      expect(result.error).toBe("You must be signed in.");
    });
  });

  describe("shareCollection", () => {
    it("generates a share token and returns URL", async () => {
      // First .eq() returns mockQueryBuilder for chaining to .single()
      // Second .eq() resolves directly for the update call
      mockQueryBuilder.eq
        .mockReturnValueOnce(mockQueryBuilder) // select chain
        .mockResolvedValueOnce({ error: null }); // update chain

      mockQueryBuilder.single.mockResolvedValueOnce({
        data: { share_token: null },
        error: null,
      });

      const result = await shareCollection("col-1");
      expect(result.error).toBeNull();
      expect(result.shareUrl).toBe("/share/generated-uuid");
    });

    it("returns existing share URL if already shared", async () => {
      mockQueryBuilder.eq.mockReturnValueOnce(mockQueryBuilder);
      mockQueryBuilder.single.mockResolvedValueOnce({
        data: { share_token: "existing-token" },
        error: null,
      });

      const result = await shareCollection("col-1");
      expect(result.error).toBeNull();
      expect(result.shareUrl).toBe("/share/existing-token");
    });

    it("returns error when not authenticated", async () => {
      mockAuth.getUser.mockResolvedValueOnce({
        data: { user: null },
        error: null,
      });

      const result = await shareCollection("col-1");
      expect(result.error).toBe("You must be signed in.");
    });
  });

  describe("revokeShare", () => {
    it("sets share_token to null and revalidates", async () => {
      mockQueryBuilder.eq.mockResolvedValueOnce({ error: null });

      const result = await revokeShare("col-1");
      expect(result.error).toBeNull();
      expect(mockRevalidatePath).toHaveBeenCalledWith("/collections/col-1");
    });

    it("returns error when not authenticated", async () => {
      mockAuth.getUser.mockResolvedValueOnce({
        data: { user: null },
        error: null,
      });

      const result = await revokeShare("col-1");
      expect(result.error).toBe("You must be signed in.");
    });
  });
});
