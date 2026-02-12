create table collections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  share_token text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Auto-update updated_at
create trigger collections_updated_at
  before update on collections
  for each row execute function update_updated_at();

-- Partial index on share_token (only index non-null values)
create index collections_share_token_idx on collections (share_token)
  where share_token is not null;

-- Index for fast lookup by user
create index collections_user_id_idx on collections (user_id);

-- RLS
alter table collections enable row level security;

create policy "Users can view own collections"
  on collections for select
  using (auth.uid() = user_id);

create policy "Users can create own collections"
  on collections for insert
  with check (auth.uid() = user_id);

create policy "Users can update own collections"
  on collections for update
  using (auth.uid() = user_id);

create policy "Users can delete own collections"
  on collections for delete
  using (auth.uid() = user_id);
