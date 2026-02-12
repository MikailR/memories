import { createClient } from "@/lib/supabase/server";

/**
 * Uploads a cropped image to Supabase Storage.
 * Returns the public URL of the uploaded image.
 */
export async function uploadImage(
  file: File | Blob,
  userId: string,
  collectionId: string,
  memoryId: string
): Promise<string> {
  const supabase = await createClient();
  const path = `${userId}/${collectionId}/${memoryId}.webp`;

  const { error } = await supabase.storage
    .from("images")
    .upload(path, file, { contentType: "image/webp", upsert: true });

  if (error) throw new Error(`Image upload failed: ${error.message}`);

  const { data } = supabase.storage.from("images").getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Uploads a voice note to Supabase Storage.
 * Returns the public URL of the uploaded voice note.
 */
export async function uploadVoiceNote(
  file: Blob,
  userId: string,
  collectionId: string,
  memoryId: string
): Promise<string> {
  const supabase = await createClient();
  const path = `${userId}/${collectionId}/${memoryId}.webm`;

  const { error } = await supabase.storage
    .from("voice-notes")
    .upload(path, file, { contentType: "audio/webm", upsert: true });

  if (error) throw new Error(`Voice note upload failed: ${error.message}`);

  const { data } = supabase.storage.from("voice-notes").getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Deletes both image and voice note files for a memory from storage.
 */
export async function deleteMemoryFiles(
  userId: string,
  collectionId: string,
  memoryId: string
): Promise<void> {
  const supabase = await createClient();

  const imagePath = `${userId}/${collectionId}/${memoryId}.webp`;
  const voicePath = `${userId}/${collectionId}/${memoryId}.webm`;

  await Promise.all([
    supabase.storage.from("images").remove([imagePath]),
    supabase.storage.from("voice-notes").remove([voicePath]),
  ]);
}
