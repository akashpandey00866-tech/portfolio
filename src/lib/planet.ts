import { z } from "zod";
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
export const planetSchema = z.object({
  symbol: z.enum(["planet", "asteroid", "black-hole"]).default("planet"),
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
export const categoryPresets: Record<string, Partial<Planet>> = {
  ai: { style: "ocean", base: "#064E3B", land: "#00D9A3", atmosphere: 0.78, roughness: 0.48, metal: 0.28, rings: false },
  saas: { style: "ocean", base: "#064E3B", land: "#14B8A6", atmosphere: 0.55, roughness: 0.34, metal: 0.32, rings: false },
  ecommerce: { style: "rock", base: "#080F1F", land: "#D4AF37", atmosphere: 0.42, roughness: 0.44, metal: 0.65, rings: true, gold: "#F5D78E" },
  "e-commerce": { style: "rock", base: "#080F1F", land: "#D4AF37", atmosphere: 0.42, roughness: 0.44, metal: 0.65, rings: true, gold: "#F5D78E" },
  frontend: { style: "ocean", base: "#064E3B", land: "#5EEAD4", atmosphere: 0.72, roughness: 0.25, metal: 0.48, rings: false },
  "3d & webgl": { style: "ocean", base: "#064E3B", land: "#00D9A3", atmosphere: 0.8, roughness: 0.28, metal: 0.45, rings: true, gold: "#D4AF37" },
  backend: { style: "rock", base: "#090E12", land: "#0D9488", atmosphere: 0.28, roughness: 0.72, metal: 0.52, rings: false },
  "full-stack": { style: "rock", base: "#064E3B", land: "#D4AF37", atmosphere: 0.48, roughness: 0.42, metal: 0.68, rings: true, gold: "#D4AF37" },
  "web apps": { style: "ocean", base: "#080F1F", land: "#00D9A3", atmosphere: 0.52, roughness: 0.36, metal: 0.42, rings: false },
  dashboard: { style: "rock", base: "#080F1F", land: "#94A3B8", atmosphere: 0.35, roughness: 0.38, metal: 0.58, rings: true, gold: "#D4AF37" },
  mobile: { style: "rock", base: "#090E12", land: "#00D9A3", atmosphere: 0.45, roughness: 0.4, metal: 0.55, rings: false, radius: 0.72 },
  database: { style: "rock", base: "#080F1F", land: "#5EEAD4", atmosphere: 0.4, roughness: 0.32, metal: 0.62, rings: false },
  cloud: { style: "gas", base: "#064E3B", land: "#94A3B8", atmosphere: 0.82, roughness: 0.75, metal: 0.14, rings: true, gold: "#D4AF37" },
  "open source": { style: "gas", base: "#064E3B", land: "#00D9A3", atmosphere: 0.68, roughness: 0.68, metal: 0.18, rings: false },
  "ai & tools": { style: "ocean", base: "#064E3B", land: "#00D9A3", atmosphere: 0.76, roughness: 0.45, metal: 0.3, rings: true, gold: "#D4AF37" },
};

export function planetFor(id: string, category?: string) {
  const n = Array.from(id).reduce(
    (h, c) => (Math.imul(31, h) + c.charCodeAt(0)) >>> 0,
    7,
  );
  const preset = category ? categoryPresets[category.trim().toLowerCase()] : undefined;
  return planetSchema.parse({
    radius: preset?.radius ?? 0.78 + (n % 35) / 100,
    style: preset?.style ?? ["rock", "ocean", "gas"][n % 3],
    base: preset?.base ?? "#064e3b",
    land: preset?.land ?? ["#00d9a3", "#f5d78e", "#0d9488", "#94a3b8"][n % 4],
    roughness: preset?.roughness ?? 0.62,
    metal: preset?.metal ?? 0.24,
    atmosphere: preset?.atmosphere ?? 0.4,
    rings: preset?.rings ?? n % 2 === 0,
    gold: preset?.gold ?? "#d4af37",
    rotation: 0.06 + (n % 18) / 100,
    distance: 0.88 + (n % 26) / 100,
    speed: 0.08 + (n % 20) / 100,
  });
}

// Deterministic non-overlapping orbital slot placement for up to 8 planets per cluster.
export function orbitalSlots<T extends { settings: Pick<Planet, "radius" | "distance" | "speed"> }>(
  bodies: T[],
  time: number,
  spreadX = 2.45,
  spreadY = 1.85,
): [number, number, number][] {
  const count = bodies.length;
  if (!count) return [];
  if (count === 1) return [[0, 0, 0]];
  const positions: [number, number, number][] = bodies.map((b, i) => {
    const angle = (i * 2 * Math.PI) / count + time * 0.038 + Math.sin(time * b.settings.speed * 0.4 + i) * 0.08;
    const dist = Math.max(0.88, Math.min(1.18, b.settings.distance));
    return [
      spreadX * Math.cos(angle) * dist,
      spreadY * Math.sin(angle) * (0.9 + (i % 2) * 0.12),
      Math.sin(angle * 2) * 0.45,
    ];
  });
  // Single deterministic separation pass prevents any adjacent planet overlap.
  const minGap = 0.92;
  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      const dx = positions[j][0] - positions[i][0];
      const dy = positions[j][1] - positions[i][1];
      const d = Math.hypot(dx, dy) || 0.001;
      if (d < minGap) {
        const push = (minGap - d) * 0.5;
        const nx = dx / d;
        const ny = dy / d;
        positions[i][0] -= nx * push;
        positions[i][1] -= ny * push;
        positions[j][0] += nx * push;
        positions[j][1] += ny * push;
      }
    }
  }
  return positions;
}
