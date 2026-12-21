alter table public.users
  add column if not exists account_open_clicked boolean not null default false;

drop table if exists public.account_open_clicks;
