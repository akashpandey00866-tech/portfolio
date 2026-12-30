import { api } from "./api";
import { localEnabled } from "./local-enabled";
import type { Tables } from "./supabase/database";
export * from "./local-sections";
export async function localContent(): Promise<
  Record<
    string,
    (Tables["profiles"] & {
      identity?: import("./local-sections").Identity;
      concepts?: string;
      example?: string;
    })[]
  >
> {
  return (await localEnabled()) ? api("/content") : {};
}
export function saveContent(form: FormData) {
  return api<string>("/content", form);
}
