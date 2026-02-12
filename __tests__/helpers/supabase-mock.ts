import { vi } from "vitest";
import type {
  Collection,
  CollectionWithCount,
  Memory,
  Profile,
} from "@/types/database";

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

export const mockMemories: Memory[] = [
  {
    id: "mem-1",
    collection_id: "col-1",
    image_url: "https://storage.test/images/user-123/col-1/mem-1.webp",
    voice_note_url:
      "https://storage.test/voice-notes/user-123/col-1/mem-1.webm",
    waveform_data: [0.2, 0.5, 0.8, 1.0, 0.6, 0.3, 0.7, 0.9, 0.4, 0.1],
    duration_seconds: 12.5,
    sort_order: 1,
    created_at: "2024-06-15T10:00:00Z",
  },
  {
    id: "mem-2",
    collection_id: "col-1",
    image_url: "https://storage.test/images/user-123/col-1/mem-2.webp",
    voice_note_url: null,
    waveform_data: null,
    duration_seconds: null,
    sort_order: 2,
    created_at: "2024-06-16T14:30:00Z",
  },
  {
    id: "mem-3",
    collection_id: "col-1",
    image_url: "https://storage.test/images/user-123/col-1/mem-3.webp",
    voice_note_url:
      "https://storage.test/voice-notes/user-123/col-1/mem-3.webm",
    waveform_data: [0.1, 0.3, 0.5, 0.7, 0.9, 1.0, 0.8, 0.6, 0.4, 0.2],
    duration_seconds: 45.0,
    sort_order: 3,
    created_at: "2024-06-17T09:15:00Z",
  },
];

export const mockMemory: Memory = mockMemories[0];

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
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: mockProfile, error: null }),
  };

  const mockStorageBucket = {
    upload: vi.fn().mockResolvedValue({ error: null }),
    getPublicUrl: vi.fn().mockReturnValue({
      data: { publicUrl: "https://storage.test/public/file.webp" },
    }),
    remove: vi.fn().mockResolvedValue({ error: null }),
  };

  const mockStorage = {
    from: vi.fn().mockReturnValue(mockStorageBucket),
  };

  return {
    auth: mockAuth,
    from: vi.fn().mockReturnValue(mockQueryBuilder),
    storage: mockStorage,
    _queryBuilder: mockQueryBuilder,
    _storageBucket: mockStorageBucket,
  };
}
