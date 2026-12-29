export const sectionTitles: Record<string, string> = {
  about: "About me",
  skills: "Milky Way of skills",
  projects: "Projects",
  experience: "Experience",
  services: "Services",
  ideas: "Ideas",
  resume: "Resume",
  contact: "Contact me",
};
const aliases: Record<string, string> = {
  expertise: "skills",
  journey: "experience",
  missions: "projects",
  innovation: "ideas",
};
export function sectionPath(id: string) {
  return id === "home" ? "/" : "/" + (aliases[id] ?? id);
}
