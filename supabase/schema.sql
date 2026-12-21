-- ElliraAI Supabase schema. Run once in Supabase SQL Editor.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'User',
  email text,
  "assistantName" text not null default 'Ellira',
  "businessName" text not null default '',
  "businessType" text not null default '',
  "businessDescription" text not null default '',
  tone text not null default 'friendly',
  theme text not null default 'dark',
  "enableVoice" boolean not null default true,
  pages jsonb not null default '[]'::jsonb,
  "enableNavigation" boolean not null default true,
  "geminiApiKey" text,
  "geminiStatus" text not null default 'active',
  "totalMessages" integer not null default 0,
  plan text not null default 'free' check (plan in ('free','pro')),
  "requestLimit" integer not null default 200,
  "proExpiresAt" timestamptz,
  "isSetupComplete" boolean not null default false,
  embed_token uuid unique default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.billing_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id text not null unique,
  amount numeric(10,2) not null,
  plan text not null,
  status text not null default 'created',
  payment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_email_idx on public.profiles(email);
create index if not exists billing_orders_user_id_idx on public.billing_orders(user_id);

alter table public.profiles enable row level security;
alter table public.billing_orders enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
drop policy if exists "Users can read their own billing orders" on public.billing_orders;
create policy "Users can read their own billing orders" on public.billing_orders
  for select to authenticated using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Service-role access is used only by the Express API and bypasses RLS.
