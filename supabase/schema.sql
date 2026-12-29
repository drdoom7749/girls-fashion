-- GLAMORA Purchases Table Schema for Supabase Project: ncachgeydgmyqxjqtyas
-- Run this script once in your Supabase Dashboard -> SQL Editor -> New Query.

create table if not exists public.purchases (
  id text primary key,
  user_id text not null,
  order_number text not null unique,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  payment_method text not null check (payment_method in ('cod', 'upi', 'card', 'netbanking')),
  payment_status text not null check (payment_status in ('pending_cod', 'awaiting_gateway', 'paid_verified')),
  status text not null default 'placed' check (status in ('placed', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  subtotal integer not null check (subtotal >= 0),
  discount integer not null default 0 check (discount >= 0),
  shipping integer not null default 0 check (shipping >= 0),
  total integer not null check (total >= 0),
  coupon_code text not null default '',
  item_summary text not null default '',
  item_count integer not null default 1 check (item_count >= 1),
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for fast order lookups by customer, status, and newest purchases
create index if not exists idx_purchases_user_id on public.purchases (user_id);
create index if not exists idx_purchases_created_at on public.purchases (created_at desc);
create index if not exists idx_purchases_status on public.purchases (status);
create index if not exists idx_purchases_customer_email on public.purchases (customer_email);

-- Automatically update updated_at on row modifications
create or replace function public.handle_purchases_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_purchases_updated_at on public.purchases;
create trigger trg_purchases_updated_at
  before update on public.purchases
  for each row
  execute function public.handle_purchases_updated_at();

-- Strict Row Level Security:
-- Browser clients have zero direct access; only your authenticated server
-- using SUPABASE_SERVICE_ROLE_KEY can read and write purchase records.
alter table public.purchases enable row level security;

revoke all on public.purchases from anon, authenticated;
