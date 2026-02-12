import { vi } from "vitest";
import type { Collection, CollectionWithCount, Profile } from "@/types/database";

export const mockUser = {
  id: "user-123",
  email: "test@example.com",
  aud: "authenticated",
  role: "authenticated",
  created_at: "2024-01-01T00:00:00Z",
  app_metadata: {},
  user_metadata: { display_name: "Test User" },
};

export const mockProfile: Profile = {
  id: "user-123",
  email: "test@example.com",
  display_name: "Test User",
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
};

export const mockCollections: CollectionWithCount[] = [
  {
    id: "col-1",
    user_id: "user-123",
    title: "Summer 2024",
    share_token: null,
    created_at: "2024-06-01T00:00:00Z",
    updated_at: "2024-06-01T00:00:00Z",
    memory_count: 5,
  },
  {
    id: "col-2",
    user_id: "user-123",
    title: "Winter Holidays",
    share_token: "abc123",
    created_at: "2024-12-01T00:00:00Z",
    updated_at: "2024-12-01T00:00:00Z",
    memory_count: 0,
  },
];

export const mockCollection: Collection = {
  id: "col-1",
  user_id: "user-123",
  title: "Summer 2024",
  share_token: null,
  created_at: "2024-06-01T00:00:00Z",
  updated_at: "2024-06-01T00:00:00Z",
};

export function createMockSupabaseClient() {
  const mockAuth = {
    getUser: vi.fn().mockResolvedValue({
      data: { user: mockUser },
      error: null,
    }),
    signUp: vi.fn().mockResolvedValue({ data: { user: mockUser }, error: null }),
    signInWithPassword: vi.fn().mockResolvedValue({
      data: { user: mockUser },
      error: null,
    }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
  };

  const mockQueryBuilder = {
    select: vi.fn().mockReturnThis(),
    insert: vi.fn().mockReturnThis(),
    update: vi.fn().mockReturnThis(),
    delete: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: mockProfile, error: null }),
    order: vi.fn().mockResolvedValue({ data: [], error: null }),
  };

  return {
    auth: mockAuth,
    from: vi.fn().mockReturnValue(mockQueryBuilder),
    _queryBuilder: mockQueryBuilder,
  };
}
