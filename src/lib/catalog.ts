import {portfolioTag} from "./portfolio-cache";
import { publicConfig } from "@/config/public";
import { unstable_cache } from "next/cache";
import {studioId,readStudio} from "./studio-home";
import {skillGroups} from "./skills";
import {localContent} from "./local-content";
import {localProjects} from "./local-projects";
import { cache } from "react";
import { projects as builtInProjects, type Project } from "@/data/portfolio";
import { visitor, configured } from "./supabase/server";
import type { Tables } from "./supabase/database";
import { planetSchema, planetFor } from "./planet";
import { link } from "./validation";
type Content = (Tables["profiles"] & {identity?:import("./local-sections").Identity;concepts?:string;example?:string});
type Entry = Tables["projects"] & {
  project_categories: Content | null;
  project_features: { title: string }[];
  project_media: { path: string; title: string }[];
  project_technologies: { technologies: Content | null }[];
  architecture_nodes: { id: string; title: string }[];
  architecture_connections: { source: string; target: string }[];
  planet_configurations: { settings: unknown } | null;
};
function project(row: Entry): Project {
  const media = row.project_media.slice().sort((a,b) => a.title.localeCompare(b.title, "en", {numeric:true}) || a.path.localeCompare(b.path)).map((m) => "/assets/" + m.path);
  const title = (id: string) =>
    row.architecture_nodes.find((n) => n.id === id)?.title || "";
  const planet =
    planetSchema.safeParse(row.planet_configurations?.settings).data ??
    planetFor(row.id, row.project_categories?.title);
  const links: Project["links"] = [];
  if (row.demo && link.safeParse(row.demo).success)
    links.push({ label: "Live demo", href: row.demo, kind: "live" });
  if (row.source && link.safeParse(row.source).success)
    links.push({ label: "Source code", href: row.source, kind: "code" });
  const metrics = Array.isArray(row.metrics)
    ? row.metrics.filter(
        (m): m is { value: string; label: string } =>
          !!m &&
          typeof m === "object" &&
          typeof (m as { value?: unknown }).value === "string" &&
          typeof (m as { label?: unknown }).label === "string",
      )
    : [];
  const videoUrl =
    row.video_url && link.safeParse(row.video_url).success ? row.video_url : "";
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    category: row.project_categories?.title || "Other",
    featured: !!row.featured,
    summary: row.body,
    tagline: row.body,
    overview: row.approach_summary ? [row.approach_summary] : [],
    year: row.created_at.slice(0, 4),
    role: row.role || "—",
    timeline: row.timeline || "—",
    team: row.team || "—",
    reflection: row.outcome || "",
    outcome: row.outcome || "—",
    challenge: row.challenge || "—",
    problem: row.problem || "",
    solution: row.solution || "",
    approachSummary: "",
    process: row.process || "",
    challengeSolution: row.challenge_solution || "",
    dbArchitecture: row.db_architecture || "",
    futureImprovements: row.future_improvements || "",
    videoUrl,
    relatedSlugs: Array.isArray(row.related_slugs) ? row.related_slugs : [],
    stack: row.project_technologies.flatMap((t) =>
      t.technologies ? [t.technologies.title] : [],
    ),
    approach: row.project_features.map((f) => ({ title: f.title, detail: "" })),
    highlights: row.project_features.map((f) => f.title),
    cover: media[0] || builtInProjects.find(p => p.slug === row.slug)?.cover || "/images/project-fallback.svg",
    metrics,
    accent: planet.land,
    accentSoft: planet.gold,
    links,
    planet,
    media,
    seo: row.seo || "",
    diagram: row.architecture_connections.map((c) => [
      title(c.source),
      title(c.target),
    ]),
  };
}
export const catalog = cache(async () => {
  const sample = !configured && publicConfig.sampleMode;
  const content: Record<string, Content[]> = {};
  if (!configured) {
    const projects=sample?(await localProjects()).filter(p=>!p.hidden):[];
    if(sample) {
      Object.assign(content,await localContent());
      content.technologies ??= Object.values(skillGroups).flat().map(title=>({title,body:"",url:null,id:title} as Content));
    }
    return {sample:false,content,projects,skillProjects:content.home?[]:projects};
  }
  return publicCatalog();
});

const publicCatalog = unstable_cache(async () => {
  const sample = false;
  const content: Record<string, Content[]> = {};
  const db = visitor();
  const chapters = Promise.all(
    [
      "profiles",
      "experiences",
      "services",
      "resumes",
      "site_settings",
      "technologies",
    ].map(async (t) => {
      const { data, error } = await db
        .from(t)
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw Error("Published content unavailable");
      content[t] = data;
    }),
  );
  const projectQuery = db
    .from("projects")
    .select(
      "*,project_categories(*),project_media(path,title),project_features(title),project_technologies(technologies(title)),architecture_nodes(id,title),architecture_connections(source,target),planet_configurations(settings)",
    )
    .order("featured", { ascending: false })
    .order("title");
  const [{data,error}] = await Promise.all([projectQuery, chapters]);
  if (error) throw Error("Project catalog unavailable");
  const settings=content.site_settings.find(r=>r.id===studioId);
  content.site_settings=content.site_settings.filter(r=>r.id!==studioId);
  const home=readStudio(settings?.body);
  if(settings&&home){
    const {brand,role,location,pitch}=home;
    content.home=[{...settings,title:home.name,body:home.intro,identity:{brand,role,location,pitch,portrait:""}}];
    content.contact=[{...settings,title:home.contact,body:home.message}];
    content.socials=home.links.map(({label,url},i)=>({...settings,id:"social-"+i,title:label,url,body:""}));
  }
  return {
    sample,
    content,
    skillProjects: undefined,
    projects: (data as unknown as Entry[]).map(project),
  };
}, ["portfolio-v2", publicConfig.supabaseUrl ?? ""], {
  revalidate: 60,
  tags: [portfolioTag],
});
