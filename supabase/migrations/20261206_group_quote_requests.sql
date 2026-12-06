create table if not exists public.group_quote_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reference text not null unique,
  pool_id text not null,
  route text not null,
  origin_code text not null,
  destination_code text not null,
  travel_date text not null,
  traveler_count integer not null check (traveler_count > 0),
  estimated_base_fare integer not null check (estimated_base_fare >= 0),
  estimated_discount_percent integer not null check (estimated_discount_percent between 0 and 100),
  estimated_savings_per_seat integer not null check (estimated_savings_per_seat >= 0),
  estimated_total_savings integer not null check (estimated_total_savings >= 0),
  estimated_perks jsonb not null default '[]'::jsonb,
  contact_email text not null,
  notes text not null default '',
  request_status text not null default 'draft' check (request_status in ('draft', 'submitted', 'responded', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists group_quote_requests_user_created_idx
  on public.group_quote_requests (user_id, created_at desc);

alter table public.group_quote_requests enable row level security;

drop policy if exists "Users can read their own group quote requests" on public.group_quote_requests;
create policy "Users can read their own group quote requests"
  on public.group_quote_requests for select
  using (auth.uid() = user_id);

drop policy if exists "Users can create their own group quote requests" on public.group_quote_requests;
create policy "Users can create their own group quote requests"
  on public.group_quote_requests for insert
  with check (auth.uid() = user_id);

grant select, insert on public.group_quote_requests to authenticated;
