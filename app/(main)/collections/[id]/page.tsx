import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { BrowserView } from "./browser-view";

interface CollectionDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CollectionDetailPage({
  params,
}: CollectionDetailPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: collection, error: collectionError } = await supabase
    .from("collections")
    .select("*")
    .eq("id", id)
    .single();

  if (collectionError || !collection) {
    notFound();
  }

  const { data: memories } = await supabase
    .from("memories")
    .select("*")
    .eq("collection_id", id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <BrowserView collection={collection} memories={memories ?? []} />
  );
}
