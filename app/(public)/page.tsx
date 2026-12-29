import {readMoons} from "@/lib/moon-store";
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

export default async function HomePage(){
 const {content}=await catalog();
 const moons=await readMoons(content.site_settings);
 return <div className="relative landing"><MapStage moons={moons.map(m=>m.visible?m:null)}/><Hero/></div>
}