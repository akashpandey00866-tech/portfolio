import { api } from "./api";
import { localEnabled } from "./local-enabled";
import { projects, type Project } from "@/data/portfolio";
export { newProject } from "./blank-project";
export async function localProjects() {
  return (await localEnabled()) ? api<Project[]>("/projects") : projects;
}
export function updateLocal(form: FormData) {
  return api<string>("/projects", form);
}
