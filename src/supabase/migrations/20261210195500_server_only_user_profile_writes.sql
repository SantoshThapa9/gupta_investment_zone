drop policy if exists "Anonymous inserts for Google profiles"
  on public.users;

revoke insert on public.users from anon, authenticated;
grant insert on public.users to service_role;
