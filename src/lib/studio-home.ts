import { z } from "zod";
import { link } from "./validation";
export const studioId = "6df7ae6b-7da7-4ea0-8083-39fa3719dcda";
const line = (max: number) => z.string().trim().min(1).max(max);
export const studioSchema = z.object({
  name: line(100),
  intro: line(1600),
  brand: line(28),
  role: line(60),
  pitch: line(160),
  location: line(80),
  contact: line(90),
  message: z.string().trim().max(800),
  links: z.array(z.object({ label: line(60), url: link.max(700) })).max(6),
});
export function readStudio(body?: string) {
  if (!body) return;
  try {
    return studioSchema.safeParse(JSON.parse(body)).data;
  } catch {
    return;
  }
}
