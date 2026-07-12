-- Ballu's Sanctuary — schema à exécuter dans Supabase (SQL Editor).
-- Sûr à ré-exécuter : tout est idempotent.

-- 1) PROFILES : 1 pour 1 avec auth.users (le compte géré par Supabase)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Crée automatiquement une ligne profiles à chaque inscription.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2) GAME_PROFILES : un espace de progression par (utilisateur, jeu)
create table if not exists public.game_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  game_slug text not null,
  created_at timestamptz not null default now(),
  unique (user_id, game_slug)
);

alter table public.game_profiles enable row level security;

drop policy if exists "game_profiles_owner" on public.game_profiles;
create policy "game_profiles_owner" on public.game_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 3) ROSTER_ENTRIES : la boîte de héros reconnue (remplie plus tard)
create table if not exists public.roster_entries (
  id uuid primary key default gen_random_uuid(),
  game_profile_id uuid not null references public.game_profiles (id) on delete cascade,
  unit_id integer not null,
  ascension text not null,
  si integer,
  furniture integer,
  engraving integer,
  updated_at timestamptz not null default now(),
  unique (game_profile_id, unit_id)
);

alter table public.roster_entries enable row level security;

drop policy if exists "roster_entries_owner" on public.roster_entries;
create policy "roster_entries_owner" on public.roster_entries
  for all
  using (
    exists (
      select 1 from public.game_profiles gp
      where gp.id = game_profile_id and gp.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.game_profiles gp
      where gp.id = game_profile_id and gp.user_id = auth.uid()
    )
  );
