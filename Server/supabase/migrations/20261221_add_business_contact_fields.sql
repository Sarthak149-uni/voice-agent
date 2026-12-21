alter table public.profiles
  add column if not exists "businessWebsite" text not null default '',
  add column if not exists "businessContactEmail" text not null default '',
  add column if not exists "businessContactPhone" text not null default '';

comment on column public.profiles."businessWebsite" is 'Public business website configured by the profile owner';
comment on column public.profiles."businessContactEmail" is 'Public business contact email configured by the profile owner';
comment on column public.profiles."businessContactPhone" is 'Public business contact phone configured by the profile owner';
