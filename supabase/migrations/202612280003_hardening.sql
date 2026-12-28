-- Part 5: Forward-compatible hardening, indexing, and analytics decoupling.

-- 1. Defense-in-depth: explicit published-state and parent-project checks on public Storage reads.
drop policy if exists read_portfolio on storage.objects;
create policy read_portfolio on storage.objects
  for select to anon, authenticated
  using (
    bucket_id = 'portfolio'
    and (
      exists (
        select 1
        from public.project_media m
        join public.projects p on p.id = m.project_id
        where m.path = storage.objects.name
          and m.state = 'published'
          and p.state = 'published'
      )
      or exists (
        select 1
        from public.resumes r
        where r.path = storage.objects.name
          and r.state = 'published'
      )
    )
  );

-- 2. Decouple retention cleanup from per-batch analytics ingestion to avoid write contention.
create or replace function public.analytics_ingest(batch jsonb)
  returns void language plpgsql security invoker set search_path = '' as $$
begin
  if not (select enabled from public.analytics_settings) or jsonb_array_length(batch) > 25 then
    return;
  end if;
  insert into public.analytics_events(id, sid, visitor, kind, page, detail, value, source, browser, device, country)
  select id, sid, visitor, kind, page, detail, value, source, browser, device, country
  from jsonb_to_recordset(batch) as e(
    id uuid, sid uuid, visitor uuid, kind text, page text, detail text,
    value numeric, source text, browser text, device text, country text
  )
  on conflict (id) do nothing;
end $$;

-- 3. Admin-only orphan storage detection (never returns referenced or recently uploaded <1h objects).
create or replace function public.orphan_storage_paths()
  returns table(path text) language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() and current_setting('role') <> 'service_role' then
    raise exception 'Forbidden';
  end if;
  return query
  select o.name
  from storage.objects o
  where o.bucket_id = 'portfolio'
    and coalesce(o.created_at, now()) < now() - interval '1 hour'
    and not exists (select 1 from public.project_media m where m.path = o.name)
    and not exists (select 1 from public.resumes r where r.path = o.name);
end $$;
revoke all on function public.orphan_storage_paths() from public, anon, authenticated;
grant execute on function public.orphan_storage_paths() to authenticated, service_role;

-- 4. Indexes for bounded admin pagination & sorting.
create index if not exists projects_created_idx on public.projects(created_at desc);
create index if not exists client_inquiries_created_idx on public.client_inquiries(created_at desc);
create index if not exists activity_logs_created_idx on public.activity_logs(created_at desc);
create index if not exists project_media_created_idx on public.project_media(created_at desc);
