-- Smart Mess Manager database schema (run in Supabase SQL Editor)
create extension if not exists pgcrypto;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'admin' check (role in ('admin','viewer')),
  created_at timestamptz default now()
);
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(), name text not null, phone text,
  active boolean not null default true, created_by uuid references auth.users(id), created_at timestamptz default now()
);
create table if not exists public.deposits (
  id uuid primary key default gen_random_uuid(), member_id uuid not null references public.members(id),
  amount numeric(12,2) not null check(amount>0), entry_date date not null, note text,
  created_by uuid references auth.users(id), created_at timestamptz default now()
);
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(), member_id uuid not null references public.members(id),
  meal_date date not null, count numeric(6,2) not null default 0 check(count>=0),
  created_by uuid references auth.users(id), updated_by uuid references auth.users(id),
  unique(member_id,meal_date)
);
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(), entry_date date not null, category text not null,
  description text not null, amount numeric(12,2) not null check(amount>0),
  created_by uuid references auth.users(id), created_at timestamptz default now()
);
create table if not exists public.market_items (
  id uuid primary key default gen_random_uuid(), item_name text not null, quantity text,
  estimated_amount numeric(12,2) default 0, entry_date date not null,
  created_by uuid references auth.users(id), created_at timestamptz default now()
);
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.profiles where id=auth.uid() and role='admin');
$$;
alter table public.profiles enable row level security;
alter table public.members enable row level security;
alter table public.deposits enable row level security;
alter table public.meals enable row level security;
alter table public.expenses enable row level security;
alter table public.market_items enable row level security;
-- Profiles: users can read their own profile; admins can manage all profiles
create policy "profile read" on public.profiles for select to authenticated using (id=auth.uid() or public.is_admin());
create policy "profile admin manage" on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- Mess data: only admins can access and modify the shared mess ledger
create policy "members admin all" on public.members for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "deposits admin all" on public.deposits for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "meals admin all" on public.meals for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "expenses admin all" on public.expenses for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "market admin all" on public.market_items for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- After creating the first user in Authentication > Users, replace EMAIL below and run:
-- insert into public.profiles(id,email,role)
-- select id,email,'admin' from auth.users where email='YOUR_ADMIN_EMAIL';
-- For each additional admin: create their Auth user, then run the same INSERT for their email.
-- For a read-only account use role='viewer' (the current app UI is admin-focused).
