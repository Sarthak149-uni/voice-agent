-- Private per-user document knowledge base for ElliraAI.
create table if not exists public.business_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  filename text not null,
  mime_type text not null default 'application/octet-stream',
  created_at timestamptz not null default now()
);
create table if not exists public.business_knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.business_documents(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  chunk_index integer not null,
  content text not null,
  created_at timestamptz not null default now(),
  unique(document_id, chunk_index)
);
create index if not exists business_documents_user_created_idx on public.business_documents(user_id, created_at desc);
create index if not exists business_chunks_user_idx on public.business_knowledge_chunks(user_id);
alter table public.business_documents enable row level security;
alter table public.business_knowledge_chunks enable row level security;
drop policy if exists "Users manage their own business documents" on public.business_documents;
create policy "Users manage their own business documents" on public.business_documents for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "Users manage their own knowledge chunks" on public.business_knowledge_chunks;
create policy "Users manage their own knowledge chunks" on public.business_knowledge_chunks for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
