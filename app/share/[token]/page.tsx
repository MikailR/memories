import { createAdminClient } from "@/lib/supabase/admin";
import { SharedView } from "./shared-view";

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
    if (process.env.NODE_ENV === "development") {
      console.error("Share page error:", collectionError);
    }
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
    <SharedView title={collection.title} memories={memories ?? []} />
  );
}
