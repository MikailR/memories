import { createAdminClient } from "@/lib/supabase/admin";
import { MemoryGrid } from "@/components/polaroid/memory-grid";

interface SharedCollectionPageProps {
  params: Promise<{ token: string }>;
}

export default async function SharedCollectionPage({
  params,
}: SharedCollectionPageProps) {
  const { token } = await params;
  const supabase = createAdminClient();

  const { data: collection, error: collectionError } = await supabase
    .from("collections")
    .select("*")
    .eq("share_token", token)
    .single();

  if (collectionError || !collection) {
    return (
      <div className="text-center py-16">
        <h1 className="font-display text-xl font-bold text-foreground mb-2">
          Not Available
        </h1>
        <p className="text-foreground-muted text-sm">
          This collection is no longer available or the link is invalid.
        </p>
      </div>
    );
  }

  const { data: memories } = await supabase
    .from("memories")
    .select("*")
    .eq("collection_id", collection.id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-foreground">
          {collection.title}
        </h1>
      </div>
      <MemoryGrid memories={memories ?? []} />
    </>
  );
}
