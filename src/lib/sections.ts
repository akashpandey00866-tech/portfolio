export const sections = {
  projects: "projects",
  categories: "project_categories",
  skills: "technologies",
  universe: "planet_configurations",
  media: "project_media",
  profile: "profiles",
  experience: "experiences",
  services: "services",
  inquiries: "client_inquiries",
  resume: "resumes",
  seo: "site_settings",
  settings: "site_settings",
  account: "administrator_roles",
  activity: "activity_logs",
} as const;
export type Section = keyof typeof sections;
export function section(s: string): s is Section {
  return Object.hasOwn(sections, s);
}
