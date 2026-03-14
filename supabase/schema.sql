-- ============================================================
-- Run this in your Supabase dashboard → SQL Editor
-- ============================================================

-- 1. Profiles table (extends auth.users)
create table public.profiles (
  id         uuid references auth.users(id) on delete cascade primary key,
  full_name  text not null,
  email      text not null,
  created_at timestamptz default now() not null
);

-- 2. Row Level Security
alter table public.profiles enable row level security;

-- Users can only read their own profile
create policy "profiles: select own"
  on public.profiles for select
  using (auth.uid() = id);

-- Users can only insert their own profile
create policy "profiles: insert own"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Users can only update their own profile
create policy "profiles: update own"
  on public.profiles for update
  using (auth.uid() = id);

-- 3. Auto-create profile on signup (optional fallback)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
