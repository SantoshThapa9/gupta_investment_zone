create table if not exists public.users (
  google_id text primary key,
  name text,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_enquiries (
  id bigint generated always as identity primary key,
  visitor_id uuid not null,
  user_id text,
  user_email text,
  user_name text,
  submitted_at timestamptz not null,
  name text not null,
  email text not null,
  phone text not null,
  message text not null default '',
  email_notification_status text not null
    check (email_notification_status in ('sent', 'failed'))
);

create table if not exists public.account_open_clicks (
  id bigint generated always as identity primary key,
  visitor_id uuid not null,
  clicked_at timestamptz not null
);

alter table public.users enable row level security;
alter table public.contact_enquiries enable row level security;
alter table public.account_open_clicks enable row level security;

grant insert on public.contact_enquiries, public.account_open_clicks
  to anon, authenticated;
grant insert on public.users to service_role;
grant usage on sequence public.contact_enquiries_id_seq, public.account_open_clicks_id_seq
  to anon, authenticated;

create policy "Anonymous inserts for contact enquiries"
  on public.contact_enquiries for insert to anon, authenticated
  with check (
    char_length(name) between 1 and 120
    and char_length(email) between 3 and 254
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    and char_length(phone) between 1 and 30
    and phone ~ '^[+]?[0-9[:space:]().-]+$'
    and char_length(regexp_replace(phone, '[^0-9]', '', 'g')) between 7 and 15
    and char_length(message) <= 5000
    and email_notification_status in ('sent', 'failed')
    and submitted_at between now() - interval '10 minutes' and now() + interval '1 minute'
  );

create policy "Anonymous inserts for account-open clicks"
  on public.account_open_clicks for insert to anon, authenticated
  with check (
    clicked_at between now() - interval '10 minutes' and now() + interval '1 minute'
  );
