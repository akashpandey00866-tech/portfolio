-- Configurable time-window rate limiting (backward-compatible with 2-arg calls).
drop function if exists public.consume(text, int);
create function public.consume(bucket_id text, maximum int, window_seconds int default 600)
returns boolean language plpgsql set search_path = '' as $$
declare
  n int;
  win interval := make_interval(secs => greatest(60, least(coalesce(window_seconds, 600), 86400)));
begin
  delete from public.request_limits where expires < now();
  insert into public.request_limits values (bucket_id, 1, now() + win)
  on conflict (bucket) do update
    set hits = public.request_limits.hits + 1
    returning hits into n;
  return n <= maximum;
end $$;
revoke all on function public.consume(text, int, int) from public, anon, authenticated;
grant execute on function public.consume(text, int, int) to service_role;
