import { createClient } from "@/lib/supabase/server";
import { CollectionList } from "@/components/collection/collection-list";
import { CreateCollectionButton } from "@/components/collection/create-collection-button";
import type { CollectionWithCount } from "@/types/database";

export default async function CollectionsPage() {
  const supabase = await createClient();

  const { data: collections } = await supabase
    .from("collections")
    .select("*, memories(count)")
    .order("created_at", { ascending: false });

  const collectionsWithCount: CollectionWithCount[] = (collections ?? []).map(
    (col) => ({
      ...col,
      memory_count: (col.memories as unknown as { count: number }[])?.[0]?.count ?? 0,
    })
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-display font-bold">Your Collections</h2>
        <CreateCollectionButton />
      </div>
      <CollectionList collections={collectionsWithCount} />
    </div>
  );
}
