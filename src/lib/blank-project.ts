import type { Project } from "@/data/portfolio";
export function newProject(slug: string): Project {
  return {
    slug,
    title: "",
    category: "Web",
    year: String(new Date().getFullYear()),
    tagline: "",
    summary: "",
    role: "Developer",
    timeline: "",
    team: "",
    cover: "/images/project-fallback.svg",
    accent: "#64f5cb",
    accentSoft: "#addfea",
    stack: [],
    overview: [],
    challenge: "",
    approach: [],
    outcome: "",
    metrics: [],
    highlights: [],
    reflection: "",
    links: [],
  };
}
