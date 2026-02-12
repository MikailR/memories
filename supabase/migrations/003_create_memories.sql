create table memories (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references collections on delete cascade,
  image_url text not null,
  voice_note_url text,
  waveform_data jsonb,
  duration_seconds real,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- Index for fast lookup by collection
create index memories_collection_id_idx on memories (collection_id);

-- RLS
alter table memories enable row level security;

create policy "Users can view own memories"
  on memories for select
  using (
    collection_id in (
      select id from collections where user_id = auth.uid()
    )
  );

create policy "Users can create memories in own collections"
  on memories for insert
  with check (
    collection_id in (
      select id from collections where user_id = auth.uid()
    )
  );

create policy "Users can update own memories"
  on memories for update
  using (
    collection_id in (
      select id from collections where user_id = auth.uid()
    )
  );

create policy "Users can delete own memories"
  on memories for delete
  using (
    collection_id in (
      select id from collections where user_id = auth.uid()
    )
  );
