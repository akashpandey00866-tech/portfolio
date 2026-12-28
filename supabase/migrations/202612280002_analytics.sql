create table public.analytics_settings (
 id boolean primary key default true check(id),
 enabled boolean not null default false,
 retention integer not null default 30 check(retention between 1 and 30)
);
insert into public.analytics_settings default values;
create table public.analytics_events (
 id uuid primary key, sid uuid not null, visitor uuid,
 recorded timestamptz not null default clock_timestamp(),
 kind text not null check(kind in ('page_view','project_view','active','demo','source','screenshot','video','planet','technology','mode','preview','intro','resume','inquiry','LCP','INP','CLS')),
 page text not null check(page in ('/','/privacy') or page ~ '^/projects/[a-z0-9-]{1,100}$'),
 detail text not null default '' check(length(detail)<=48),
 value numeric not null default 0 check(value between 0 and 600000),
 source text not null, browser text not null, device text not null, country text not null
);
create index analytics_time on public.analytics_events(recorded);
create index analytics_session on public.analytics_events(sid,recorded);
create index analytics_kind on public.analytics_events(kind,recorded);
alter table public.analytics_settings enable row level security;
alter table public.analytics_events enable row level security;
revoke all on public.analytics_events,public.analytics_settings from public,anon,authenticated;
grant select,update on public.analytics_settings to authenticated;
grant select(enabled) on public.analytics_settings to anon;
grant all on public.analytics_events,public.analytics_settings to service_role;
create policy read_switch on public.analytics_settings for select to anon using(true);
create policy admin_settings on public.analytics_settings to authenticated using(public.is_admin()) with check(public.is_admin());

create function public.analytics_cleanup() returns bigint language plpgsql security definer set search_path='' as $$
declare removed bigint;
begin
 if not public.is_admin() and current_setting('role') <> 'service_role' then raise exception 'Forbidden'; end if;
 delete from public.analytics_events where recorded<now()-make_interval(days=>(select retention from public.analytics_settings));
 get diagnostics removed=row_count;
 return removed;
end $$;

create function public.analytics_ingest(batch jsonb) returns void language plpgsql security invoker set search_path='' as $$
begin
 if not (select enabled from public.analytics_settings) or jsonb_array_length(batch)>25 then return;end if;
 perform public.analytics_cleanup();
 insert into public.analytics_events(id,sid,visitor,kind,page,detail,value,source,browser,device,country)
 select id,sid,visitor,kind,page,detail,value,source,browser,device,country from jsonb_to_recordset(batch) as e(id uuid,sid uuid,visitor uuid,kind text,page text,detail text,value numeric,source text,browser text,device text,country text)
 on conflict(id) do nothing;
end $$;

create function public.analytics_summary(since timestamptz,until_at timestamptz) returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'Forbidden';end if;
 return (
 with e as materialized (
 select * from public.analytics_events where recorded>=since and recorded<until_at and recorded>=now()-make_interval(days=>(select retention from public.analytics_settings))
 ), sessions as (
 select sid,string_agg(page,' → ' order by recorded) filter(where kind='page_view') journey,
 max(recorded) last_seen,sum(value) filter(where kind='active') seconds,
 min(recorded) filter(where kind='page_view') start_time,
 min(recorded) filter(where kind='project_view') project_time,
 max(recorded) filter(where kind='demo') demo_time,
 max(recorded) filter(where kind='inquiry') inquiry_time from e group by sid
 ), totals as (
 select count(*) sessions,count(*) filter(where last_seen>=now()-interval '5 minutes') active,
 round(avg(coalesce(seconds,0)),1) engagement,
 count(*) filter(where start_time is not null) arrivals,
 count(*) filter(where project_time>=start_time) interested,
 count(*) filter(where demo_time>=project_time and project_time>=start_time) launched,
 count(*) filter(where inquiry_time>=project_time and project_time>=start_time) contacted
 from sessions
 ), groups as (
 select kind metric,count(*)::numeric amount,'Events' category from e group by kind
 union all select 'Visitors',count(distinct visitor),'People' from e where visitor is not null having count(*)>0
 union all select 'Returning',count(*),'People' from (select visitor from e where visitor is not null group by visitor having count(distinct sid)>1) v
 union all select left(journey,400),count(*),'Journeys' from sessions where journey is not null group by 1
 union all select kind,round((percentile_cont(.75) within group(order by value))::numeric,3),'Performance' from e where kind in ('LCP','CLS','INP') group by kind
 union all select d.label,count(*),d.category from e cross join lateral (values
 ('Pages',page),('Traffic',source),('Geography',country),('Devices',device),('Browsers',browser),('Daily',to_char(recorded at time zone 'UTC','YYYY-MM-DD'))) d(category,label)
 where kind='page_view' group by d.label,d.category
 union all select page,count(*),'Projects' from e where kind='project_view' group by page
 union all select page,count(*),'Demo launches' from e where kind='demo' group by page
 union all select page,round(sum(value)/greatest(count(distinct sid),1),1),'Engaged seconds' from e where kind='active' group by page
 union all select kind||' · '||detail,count(*),'Universe' from e where kind in ('planet','technology','intro','mode','preview') group by kind,detail
 union all select page,count(distinct sid),'Realtime' from e where recorded>=now()-interval '5 minutes' group by page
 )
 select to_jsonb(totals)||jsonb_build_object('groups',coalesce((select jsonb_agg(g order by amount desc,metric) from groups g),'[]'::jsonb)) from totals
 );
end $$;
revoke all on function public.analytics_ingest(jsonb), public.analytics_cleanup(), public.analytics_summary(timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.analytics_ingest(jsonb),public.analytics_cleanup() to service_role;
grant execute on function public.analytics_cleanup(),public.analytics_summary(timestamptz,timestamptz) to authenticated;
