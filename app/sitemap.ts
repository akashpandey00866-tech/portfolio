import { siteConfig } from "@/data/portfolio";
import { catalog } from "@/lib/catalog";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const { projects } = await catalog();
  return [
    { url: siteConfig.url },
    ...projects.map((p) => ({ url: siteConfig.url + "/projects/" + p.slug })),
  ];
}
