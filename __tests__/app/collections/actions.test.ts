import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock next/cache
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

// Mock next/navigation
vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

// Mock Supabase server client
const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockEq = vi.fn();
const mockGetUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn().mockResolvedValue({
    auth: {
      getUser: () => mockGetUser(),
    },
    from: () => ({
      insert: (data: unknown) => {
        mockInsert(data);
        return { error: null };
      },
      update: (data: unknown) => {
        mockUpdate(data);
        return {
          eq: (col: string, val: string) => {
            mockEq(col, val);
            return { error: null };
          },
        };
      },
      delete: () => ({
        eq: (col: string, val: string) => {
          mockDelete();
          mockEq(col, val);
          return { error: null };
        },
      }),
    }),
  }),
}));

describe("Collection actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-123" } },
    });
  });

  describe("createCollection", () => {
    it("returns error for empty title", async () => {
      const { createCollection } = await import(
        "@/app/(main)/collections/actions"
      );
      const formData = new FormData();
      formData.set("title", "");

      const result = await createCollection(formData);
      expect(result.error).toBe("Collection title is required.");
    });

    it("returns error for title over 100 chars", async () => {
      const { createCollection } = await import(
        "@/app/(main)/collections/actions"
      );
      const formData = new FormData();
      formData.set("title", "a".repeat(101));

      const result = await createCollection(formData);
      expect(result.error).toBe("Title must be 100 characters or fewer.");
    });

    it("creates collection with valid title", async () => {
      const { createCollection } = await import(
        "@/app/(main)/collections/actions"
      );
      const formData = new FormData();
      formData.set("title", "Summer 2024");

      const result = await createCollection(formData);
      expect(result.error).toBeNull();
      expect(mockInsert).toHaveBeenCalledWith({
        user_id: "user-123",
        title: "Summer 2024",
      });
    });

    it("returns error when not authenticated", async () => {
      mockGetUser.mockResolvedValue({ data: { user: null } });

      const { createCollection } = await import(
        "@/app/(main)/collections/actions"
      );
      const formData = new FormData();
      formData.set("title", "Summer 2024");

      const result = await createCollection(formData);
      expect(result.error).toBe("You must be signed in.");
    });
  });

  describe("renameCollection", () => {
    it("returns error for empty title", async () => {
      const { renameCollection } = await import(
        "@/app/(main)/collections/actions"
      );
      const result = await renameCollection("col-1", "  ");
      expect(result.error).toBe("Collection title is required.");
    });

    it("renames collection with valid title", async () => {
      const { renameCollection } = await import(
        "@/app/(main)/collections/actions"
      );
      const result = await renameCollection("col-1", "New Title");
      expect(result.error).toBeNull();
      expect(mockUpdate).toHaveBeenCalledWith({ title: "New Title" });
      expect(mockEq).toHaveBeenCalledWith("id", "col-1");
    });
  });

  describe("deleteCollection", () => {
    it("deletes collection by id", async () => {
      const { deleteCollection } = await import(
        "@/app/(main)/collections/actions"
      );
      const result = await deleteCollection("col-1");
      expect(result.error).toBeNull();
      expect(mockDelete).toHaveBeenCalled();
      expect(mockEq).toHaveBeenCalledWith("id", "col-1");
    });
  });
});
