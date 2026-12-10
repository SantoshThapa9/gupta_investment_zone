create table if not exists public.course_subscriptions (
  order_id text primary key
    check (order_id ~ '^course_[0-9a-f]{32}$'),
  user_id text not null,
  plan_id text not null check (plan_id in ('basic', 'advanced')),
  payment_id text,
  status text not null default 'pending'
    check (status in ('pending', 'paid')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists course_subscriptions_user_paid_idx
  on public.course_subscriptions (user_id, status, paid_at desc);

alter table public.course_subscriptions enable row level security;

revoke all on public.course_subscriptions from anon, authenticated;
grant all on public.course_subscriptions to service_role;
