import { z } from "zod";
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
export const planetSchema = z.object({
  radius: z.number().min(0.5).max(1.4),
  style: z.enum(["rock", "ocean", "gas"]),
  base: color,
  land: color,
  roughness: z.number().min(0).max(1),
  metal: z.number().min(0).max(1),
  atmosphere: z.number().min(0).max(1),
  rings: z.boolean(),
  gold: color,
  rotation: z.number().min(0).max(1),
  distance: z.number().min(0.7).max(1.3),
  speed: z.number().min(0).max(1),
});
export type Planet = z.infer<typeof planetSchema>;
export function planetFor(id: string) {
  const n = Array.from(id).reduce(
    (h, c) => (Math.imul(31, h) + c.charCodeAt(0)) >>> 0,
    7,
  );
  return planetSchema.parse({
    radius: 0.78 + (n % 35) / 100,
    style: ["rock", "ocean", "gas"][n % 3],
    base: "#064e3b",
    land: ["#00d9a3", "#f5d78e", "#0d9488", "#94a3b8"][n % 4],
    roughness: 0.62,
    metal: 0.24,
    atmosphere: 0.4,
    rings: n % 2 === 0,
    gold: "#d4af37",
    rotation: 0.06 + (n % 18) / 100,
    distance: 0.85 + (n % 30) / 100,
    speed: 0.08 + (n % 24) / 100,
  });
}
