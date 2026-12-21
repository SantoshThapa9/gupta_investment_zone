create table if not exists public.course_plan_settings (
  plan_id text primary key,
  price_rupees integer not null check (price_rupees > 0 and price_rupees <= 1000000),
  updated_at timestamptz not null default timezone('utc', now())
);

insert into public.course_plan_settings (plan_id, price_rupees)
values ('basic', 5000), ('advanced', 20000)
on conflict (plan_id) do nothing;

create table if not exists public.course_live_sessions (
  id uuid primary key default gen_random_uuid(),
  audience text not null check (audience in ('basic', 'advanced', 'both')),
  title text not null,
  meeting_url text not null,
  platform text not null default 'link' check (platform in ('google-meet', 'zoom', 'link')),
  scheduled_at timestamptz not null,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.course_live_sessions
  alter column platform set default 'link';
alter table public.course_live_sessions
  drop constraint if exists course_live_sessions_platform_check;
update public.course_live_sessions
set platform = 'link'
where platform not in ('google-meet', 'zoom', 'link');
alter table public.course_live_sessions
  add constraint course_live_sessions_platform_check
  check (platform in ('google-meet', 'zoom', 'link'));

alter table public.course_plan_settings enable row level security;
alter table public.course_live_sessions enable row level security;

grant select on public.course_plan_settings to authenticated, anon;
grant select on public.course_live_sessions to authenticated;
