"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function createCollection(formData: FormData) {
  const title = (formData.get("title") as string)?.trim();

  if (!title) {
    return { error: "Collection title is required." };
  }

  if (title.length > 100) {
    return { error: "Title must be 100 characters or fewer." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in." };
  }

  const { error } = await supabase
    .from("collections")
    .insert({ user_id: user.id, title });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/collections");
  return { error: null };
}

export async function renameCollection(id: string, title: string) {
  const trimmedTitle = title.trim();

  if (!trimmedTitle) {
    return { error: "Collection title is required." };
  }

  if (trimmedTitle.length > 100) {
    return { error: "Title must be 100 characters or fewer." };
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("collections")
    .update({ title: trimmedTitle })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/collections");
  return { error: null };
}

export async function deleteCollection(id: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("collections")
    .delete()
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/collections");
  return { error: null };
}
