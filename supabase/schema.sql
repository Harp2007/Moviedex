-- MovieDex database schema. Run this whole file in Supabase: SQL Editor > New query > Run.

-- ============ TABLES ============
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  username    text unique not null check (username ~ '^[a-zA-Z0-9_]{3,20}$'),
  email       text,
  avatar_url  text,
  role        text not null default 'user' check (role in ('user', 'admin')),
  suspended   boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  movie_id    integer not null,                 -- TMDB movie id
  movie_title text not null,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  rating      integer not null check (rating between 1 and 10),
  body        text not null check (char_length(body) between 10 and 2000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (movie_id, user_id)                    -- one review per user per movie
);
create index if not exists reviews_movie_idx on public.reviews(movie_id);
create index if not exists reviews_user_idx  on public.reviews(user_id);

-- ============ HELPERS ============
-- security definer so policies can check the role without recursing into RLS
create or replace function public.is_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_active_user()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and suspended = false);
$$;

-- Create a profile automatically on sign-up (role is ALWAYS 'user' here)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare uname text;
begin
  uname := coalesce(nullif(new.raw_user_meta_data->>'username', ''), 'user_' || substr(new.id::text, 1, 8));
  insert into public.profiles (id, username, email) values (new.id, uname, new.email);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Stop non-admins from changing their own role or suspension status
create or replace function public.protect_profile_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.role := old.role;
    new.suspended := old.suspended;
    new.email := old.email;
  end if;
  return new;
end $$;

drop trigger if exists protect_profile_columns on public.profiles;
create trigger protect_profile_columns before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- Admin-only hard delete of a user (removes the auth account; profile + reviews cascade)
create or replace function public.admin_delete_user(target uuid)
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_admin() then raise exception 'Not authorised'; end if;
  if target = auth.uid() then raise exception 'You cannot delete yourself'; end if;
  if exists (select 1 from public.profiles where id = target and role = 'admin') then
    raise exception 'Admins cannot be deleted from the dashboard';
  end if;
  delete from auth.users where id = target;
end $$;
revoke all on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_delete_user(uuid) to authenticated;

-- ============ ROW LEVEL SECURITY ============
alter table public.profiles enable row level security;
alter table public.reviews  enable row level security;

-- profiles
drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select using (true);

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "admin update profiles" on public.profiles;
create policy "admin update profiles" on public.profiles for update
  using (public.is_admin()) with check (public.is_admin());

-- reviews
drop policy if exists "reviews readable" on public.reviews;
create policy "reviews readable" on public.reviews for select using (true);

drop policy if exists "insert own review" on public.reviews;
create policy "insert own review" on public.reviews for insert
  with check (auth.uid() = user_id and public.is_active_user());

drop policy if exists "update own review" on public.reviews;
create policy "update own review" on public.reviews for update
  using (auth.uid() = user_id and public.is_active_user())
  with check (auth.uid() = user_id and public.is_active_user());

drop policy if exists "delete own review" on public.reviews;
create policy "delete own review" on public.reviews for delete using (auth.uid() = user_id);

drop policy if exists "admin delete reviews" on public.reviews;
create policy "admin delete reviews" on public.reviews for delete using (public.is_admin());

-- ============ MAKE YOURSELF AN ADMIN ============
-- 1) Sign up normally in the app.  2) Run this once with your email:
--
--   update public.profiles set role = 'admin' where email = 'you@example.com';
