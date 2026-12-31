-- Keep the report page allowlist aligned with src/lib/analytics.ts.
alter table public.analytics_events drop constraint if exists analytics_events_page_check;
alter table public.analytics_events add constraint analytics_events_page_check
  check (page in ('/', '/privacy', '/about', '/skills', '/projects', '/experience',
    '/services', '/ideas', '/resume', '/contact') or page ~ '^/projects/[a-z0-9-]{1,100}$');
update public.analytics_events set page=replace(page, '/projects/--section-', '/')
where page ~ '^/projects/--section-(about|skills|projects|experience|services|ideas|resume|contact)$';
