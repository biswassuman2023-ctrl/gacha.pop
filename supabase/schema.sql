-- Pull & Peek schema.
-- Run once in the Supabase SQL editor (Dashboard -> SQL Editor -> New query).
--
-- Relational, not a JSON blob: a gacha has 1-10 messages, and the recipient
-- route pulls exactly one of them per turn. Rows let that stay a query
-- instead of fetching and unpacking the whole thing every pull.

create table if not exists public.gachas (
  -- Not a uuid: this is the shareable link (see src/lib/ids.ts).
  id text primary key,
  title text not null check (char_length(title) between 1 and 60),
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  gacha_id text not null references public.gachas(id) on delete cascade,
  -- Authoring order. Not the pull order - pulls are random - but it keeps a
  -- gacha reproducible and gives the unique constraint below something real.
  position smallint not null check (position between 0 and 9),
  -- The creator's short contextual line ("A little note for you").
  metadata text not null default '' check (char_length(metadata) <= 60),
  -- The secret itself.
  content text not null check (char_length(content) between 1 and 320),
  created_at timestamptz not null default now(),
  unique (gacha_id, position)
);

create index if not exists messages_gacha_id_idx on public.messages (gacha_id);

-- Row level security ON with no policies for anon/authenticated, so the
-- tables are unreachable with the publishable/anon key. Every read and write
-- goes through this app's own server routes using the secret key, which
-- bypasses RLS. That is deliberate: it means message contents can never be
-- fetched directly by a recipient's browser - the server hands back exactly
-- one message per pull and nothing else.
alter table public.gachas enable row level security;
alter table public.messages enable row level security;
