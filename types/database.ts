export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface Collection {
  id: string;
  user_id: string;
  title: string;
  share_token: string | null;
  created_at: string;
  updated_at: string;
}

export interface Memory {
  id: string;
  collection_id: string;
  image_url: string;
  voice_note_url: string | null;
  waveform_data: number[] | null;
  duration_seconds: number | null;
  sort_order: number;
  created_at: string;
}

export interface CollectionWithCount extends Collection {
  memory_count: number;
}

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at" | "updated_at">;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
      };
      collections: {
        Row: Collection;
        Insert: Omit<Collection, "id" | "created_at" | "updated_at" | "share_token">;
        Update: Partial<Omit<Collection, "id" | "user_id" | "created_at">>;
      };
      memories: {
        Row: Memory;
        Insert: Omit<Memory, "id" | "created_at">;
        Update: Partial<Omit<Memory, "id" | "collection_id" | "created_at">>;
      };
    };
  };
};
