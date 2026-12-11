-- Site-wide experience feedback. Private by default; public quotes require separate opt-in and admin approval.
create table if not exists public.site_experience_feedback (
 id uuid primary key default gen_random_uuid(),
 rating smallint not null check (rating between 1 and 5),
 outcome text not null check (outcome in ('yes','partly','no')),
 standouts text[] not null default array[]::text[]
  check (coalesce(array_length(standouts,1),0)<=4 and standouts <@ array['easy_to_use','schedule','venue_details','hosts','new_spot','hard_to_navigate','missing_venues','outdated_info','other']::text[]),
 comment text not null default '' check (char_length(comment) <= 600),
 source_path text not null check (char_length(source_path) between 1 and 160),
 quote_permission boolean not null default false,
 public_name text,
 approved_at timestamptz,
 ip_hash text not null check (ip_hash ~ '^[0-9a-f]{64}$'),
 created_at timestamptz not null default now(),
 constraint site_experience_quote_permission check (
  (not quote_permission and public_name is null and approved_at is null)
  or (quote_permission and public_name is not null and char_length(btrim(comment)) >= 15
      and char_length(btrim(public_name)) between 2 and 50)
 ),
 constraint site_experience_public_approval check (approved_at is null or quote_permission)
);
create index if not exists site_experience_created_idx on public.site_experience_feedback (created_at desc);
create index if not exists site_experience_ip_rate_idx on public.site_experience_feedback (ip_hash,created_at desc);
create index if not exists site_experience_approved_idx on public.site_experience_feedback (approved_at desc) where approved_at is not null;
alter table public.site_experience_feedback enable row level security;
revoke all on table public.site_experience_feedback from public, anon, authenticated;
grant select,insert,update,delete on table public.site_experience_feedback to service_role;
comment on table public.site_experience_feedback is 'Private website feedback; only explicitly permissioned, admin-approved quotes may appear publicly.';
