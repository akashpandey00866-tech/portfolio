import { HomeProfile } from "@/components/home-profile";
import { soundtrack } from "@/lib/ambience";
import { readMoons } from "@/lib/moon-store";
import { Hero } from "@/components/sections/hero";
import { catalog } from "@/lib/catalog";
import { MapStage } from "@/components/map";
export async function generateMetadata() {
  const { content } = await catalog();
  return {
    description:
      content.site_settings?.find((s) => s.title === "SEO")?.body ||
      "Akash Pandey · B.Tech at AKTU · Software projects and case studies",
  };
}

export default async function HomePage() {
  const { content, projects, sample } = await catalog();
  const moons = await readMoons(content.site_settings);
  return (
    <div className="relative landing">
      <MapStage
        trackUrl={await soundtrack()}
        moons={moons.map((m) => (m.visible ? m : null))}
      />
      <HomeProfile
        socials={content.socials?.map(s=>({label:s.title,href:s.url!}))}
        name={content.home?.[0]?.title}
        intro={content.home?.[0]?.body}
        sample={!!sample}
        projects={[...projects]
          .sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
          .slice(0, 3)
          .map(({ slug, title, category, cover, stack }) => ({
            slug,
            title,
            category,
            cover,
            stack,
          }))}
      >
        <Hero brand={content.home?.[0]?.identity?.brand} name={content.home?.[0]?.title} intro={content.home?.[0]?.body} />
      </HomeProfile>
    </div>
  );
}
