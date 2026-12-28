-- Part 6: Forward-compatible CMS-to-case-study parity columns on public.projects.
alter table public.projects
  add column if not exists role text not null default '',
  add column if not exists timeline text not null default '',
  add column if not exists team text not null default '',
  add column if not exists problem text not null default '',
  add column if not exists solution text not null default '',
  add column if not exists approach_summary text not null default '',
  add column if not exists process text not null default '',
  add column if not exists challenge_solution text not null default '',
  add column if not exists db_architecture text not null default '',
  add column if not exists future_improvements text not null default '',
  add column if not exists video_url text not null default '',
  add column if not exists metrics jsonb not null default '[]'::jsonb check (jsonb_typeof(metrics) = 'array'),
  add column if not exists related_slugs text[] not null default '{}';

create or replace function public.save_project(
  entry jsonb,
  existing uuid,
  skills uuid[],
  features text[],
  edges jsonb
) returns uuid language plpgsql set search_path = public, pg_temp as $$
declare
  pid uuid := coalesce(existing, gen_random_uuid());
  p projects;
begin
  if not public.is_admin() then raise exception 'Forbidden'; end if;
  p := jsonb_populate_record(null::projects, entry);
  if existing is null then
    insert into projects(
      id, title, slug, category_id, body, challenge, outcome, demo, source, seo,
      featured, state, role, timeline, team, problem, solution, approach_summary,
      process, challenge_solution, db_architecture, future_improvements, video_url,
      metrics, related_slugs
    ) values (
      pid, p.title, p.slug, p.category_id, p.body, p.challenge, p.outcome, p.demo,
      p.source, p.seo, coalesce(p.featured, false), coalesce(p.state, 'draft'),
      coalesce(p.role, ''), coalesce(p.timeline, ''), coalesce(p.team, ''),
      coalesce(p.problem, ''), coalesce(p.solution, ''), coalesce(p.approach_summary, ''),
      coalesce(p.process, ''), coalesce(p.challenge_solution, ''),
      coalesce(p.db_architecture, ''), coalesce(p.future_improvements, ''),
      coalesce(p.video_url, ''), coalesce(p.metrics, '[]'::jsonb),
      coalesce(p.related_slugs, '{}')
    );
  else
    update projects set
      title = p.title,
      slug = p.slug,
      category_id = p.category_id,
      body = p.body,
      challenge = p.challenge,
      outcome = p.outcome,
      demo = p.demo,
      source = p.source,
      seo = p.seo,
      featured = coalesce(p.featured, false),
      state = coalesce(p.state, 'draft'),
      role = coalesce(p.role, ''),
      timeline = coalesce(p.timeline, ''),
      team = coalesce(p.team, ''),
      problem = coalesce(p.problem, ''),
      solution = coalesce(p.solution, ''),
      approach_summary = coalesce(p.approach_summary, ''),
      process = coalesce(p.process, ''),
      challenge_solution = coalesce(p.challenge_solution, ''),
      db_architecture = coalesce(p.db_architecture, ''),
      future_improvements = coalesce(p.future_improvements, ''),
      video_url = coalesce(p.video_url, ''),
      metrics = coalesce(p.metrics, '[]'::jsonb),
      related_slugs = coalesce(p.related_slugs, '{}')
    where id = pid;
    if not found then raise exception 'Missing project'; end if;
  end if;
  delete from project_technologies where project_id = pid;
  insert into project_technologies(project_id, technology_id) select pid, unnest(skills);
  delete from project_features where project_id = pid;
  insert into project_features(project_id, title) select pid, unnest(features);
  delete from architecture_nodes where project_id = pid;
  insert into architecture_nodes(project_id, title)
    select distinct pid, jsonb_array_elements_text(e) from jsonb_array_elements(edges) e;
  insert into architecture_connections(project_id, source, target)
    select pid, a.id, b.id from jsonb_array_elements(edges) e
    join architecture_nodes a on a.project_id = pid and a.title = (e->>0)
    join architecture_nodes b on b.project_id = pid and b.title = (e->>1);
  return pid;
end $$;
revoke all on function public.save_project(jsonb, uuid, uuid[], text[], jsonb) from public, anon;
grant execute on function public.save_project(jsonb, uuid, uuid[], text[], jsonb) to authenticated;
