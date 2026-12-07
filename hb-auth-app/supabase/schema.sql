-- ============================================================================
-- HB+ Access Portal — Supabase Schema, RLS Policies & Domain Restriction Hook
-- Run this script in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. User profiles table (stores authenticated users & RBAC roles)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null unique,
  full_name text,
  avatar_url text,
  role text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

-- Grant authenticated users read access (RLS policies still enforce domain & role)
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;

-- Helper function to check admin role without triggering RLS recursion
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- RLS Policies: strictly enforce @hbplus.fit domain at the database layer
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  using (
    auth.uid() = id
    and lower(split_part(auth.jwt() ->> 'email', '@', 2)) = 'hbplus.fit'
  );

drop policy if exists "Admins can read all profiles" on public.profiles;
create policy "Admins can read all profiles"
  on public.profiles for select
  using (public.is_admin());

-- 2. Trigger: automatically create a profile row when a valid user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, role)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url',
    'user'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 3. Auth Hook: Server-side @hbplus.fit domain restriction (Before User Created)
--    Enable in Supabase Dashboard -> Authentication -> Auth Hooks -> Before User Created
create or replace function public.restrict_email_domain(event jsonb)
returns jsonb
language plpgsql
security definer
as $$
declare
  email_domain text;
begin
  email_domain := lower(split_part(event -> 'user' ->> 'email', '@', 2));

  if email_domain = 'hbplus.fit' then
    return '{}'::jsonb;
  end if;

  return jsonb_build_object(
    'error', jsonb_build_object(
      'http_code', 403,
      'message', 'Access restricted. Please login using your official domain email.'
    )
  );
end;
$$;

grant execute on function public.restrict_email_domain(jsonb) to supabase_auth_admin;
revoke execute on function public.restrict_email_domain(jsonb) from authenticated, anon, public;
