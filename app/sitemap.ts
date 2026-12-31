import {skillMap} from "@/lib/skills";
import {sectionTitles} from "@/lib/public-sections";
import { siteConfig } from "@/data/portfolio";
import { catalog } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const { projects,content } = await catalog();
  return [
    { url: siteConfig.url },
    ...Object.keys(sectionTitles).map(k=>({url:siteConfig.url+"/"+k})),
    ...skillMap(content.technologies??[],(await catalog()).skillProjects??projects,[]).map(s=>({url:siteConfig.url+"/skills/"+s.slug})),
    ...projects.map((p) => ({ url: siteConfig.url + "/projects/" + p.slug })),
  ];
}
