alter table public.profiles
  add column if not exists embed_token uuid;

create unique index if not exists profiles_embed_token_uidx
  on public.profiles(embed_token);

update public.profiles
set embed_token = gen_random_uuid()
where embed_token is null;
