"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  uploadImage,
  uploadVoiceNote,
  deleteMemoryFiles,
} from "@/lib/supabase/storage";

export async function createMemory(
  formData: FormData
): Promise<{ error: string | null; memoryId?: string }> {
  const collectionId = formData.get("collectionId") as string;
  const image = formData.get("image") as File | null;
  const voiceNote = formData.get("voiceNote") as Blob | null;
  const waveformDataStr = formData.get("waveformData") as string | null;
  const durationStr = formData.get("durationSeconds") as string | null;

  if (!collectionId) {
    return { error: "Collection ID is required." };
  }

  if (!image || image.size === 0) {
    return { error: "An image is required." };
  }

  if (image.size > 20 * 1024 * 1024) {
    return { error: "Image must be under 20MB." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in." };
  }

  // Verify collection ownership via RLS
  const { data: collection, error: colError } = await supabase
    .from("collections")
    .select("id")
    .eq("id", collectionId)
    .single();

  if (colError || !collection) {
    return { error: "Collection not found." };
  }

  // Get next sort order
  const { data: lastMemory } = await supabase
    .from("memories")
    .select("sort_order")
    .eq("collection_id", collectionId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .single();

  const sortOrder = (lastMemory?.sort_order ?? 0) + 1;
  const memoryId = crypto.randomUUID();

  try {
    // Upload image
    const imageUrl = await uploadImage(image, user.id, collectionId, memoryId);

    // Upload voice note if provided
    let voiceNoteUrl: string | null = null;
    if (voiceNote && voiceNote.size > 0) {
      voiceNoteUrl = await uploadVoiceNote(
        voiceNote,
        user.id,
        collectionId,
        memoryId
      );
    }

    // Parse waveform data
    let waveformData: number[] | null = null;
    if (waveformDataStr) {
      try {
        waveformData = JSON.parse(waveformDataStr);
      } catch {
        // Ignore invalid waveform data
      }
    }

    const durationSeconds = durationStr ? parseFloat(durationStr) : null;

    // Insert memory record
    const { error: insertError } = await supabase.from("memories").insert({
      id: memoryId,
      collection_id: collectionId,
      image_url: imageUrl,
      voice_note_url: voiceNoteUrl,
      waveform_data: waveformData,
      duration_seconds: durationSeconds,
      sort_order: sortOrder,
    });

    if (insertError) {
      return { error: insertError.message };
    }

    revalidatePath(`/collections/${collectionId}`);
    return { error: null, memoryId };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to create memory.",
    };
  }
}

export async function deleteMemory(
  memoryId: string,
  collectionId: string
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in." };
  }

  // Delete storage files
  await deleteMemoryFiles(user.id, collectionId, memoryId);

  // Delete database record
  const { error } = await supabase
    .from("memories")
    .delete()
    .eq("id", memoryId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/collections/${collectionId}`);
  return { error: null };
}

export async function shareCollection(
  collectionId: string
): Promise<{ error: string | null; shareUrl?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in." };
  }

  // Check if already shared
  const { data: collection } = await supabase
    .from("collections")
    .select("share_token")
    .eq("id", collectionId)
    .single();

  if (collection?.share_token) {
    return { error: null, shareUrl: `/share/${collection.share_token}` };
  }

  const shareToken = crypto.randomUUID();

  const { error } = await supabase
    .from("collections")
    .update({ share_token: shareToken })
    .eq("id", collectionId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/collections/${collectionId}`);
  return { error: null, shareUrl: `/share/${shareToken}` };
}

export async function revokeShare(
  collectionId: string
): Promise<{ error: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in." };
  }

  const { error } = await supabase
    .from("collections")
    .update({ share_token: null })
    .eq("id", collectionId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/collections/${collectionId}`);
  return { error: null };
}
