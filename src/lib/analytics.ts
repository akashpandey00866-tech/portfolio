import { z } from "zod";
export const kinds = [
  "page_view",
  "project_view",
  "active",
  "demo",
  "source",
  "screenshot",
  "video",
  "planet",
  "technology",
  "mode",
  "preview",
  "intro",
  "resume",
  "inquiry",
  "LCP",
  "INP",
  "CLS",
] as const;
export type EventName = (typeof kinds)[number];
const details = [
  "",
  "Universe",
  "Professional",
  "Desktop",
  "Tablet",
  "Mobile",
  "Started",
  "Completed",
  "Skipped",
  "Navigation",
  "Project",
  "Selected",
  "Opened",
  "Played",
] as const;
export type Detail = (typeof details)[number];
export const batchSchema = z.strictObject({
  sid: z.uuidv4(),
  visitor: z.uuidv4().nullable(),
  source: z.enum(["Direct", "Internal", "Search", "Social", "Referral"]),
  device: z.enum(["Mobile", "Desktop", "Tablet"]),
  events: z
    .array(
      z
        .strictObject({
          id: z.uuidv4(),
          page: z.string().regex(/^\/(privacy|about|skills|projects|experience|services|ideas|resume|contact|projects\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/).max(110),
          kind: z.enum(kinds),
          detail: z.enum(details),
          value: z.number().min(0).max(600000),
        })
        .refine((e) =>
          e.kind === "active"
            ? e.value <= 30
            : ["LCP", "INP", "CLS"].includes(e.kind) || e.value === 0,
        ),
    )
    .min(1)
    .max(25),
});
export type Batch = z.infer<typeof batchSchema>;
export function track(kind: EventName, detail: Detail = "", value = 0) {
  if (typeof window !== "undefined")
    window.dispatchEvent(
      new CustomEvent("nx:event", { detail: { kind, detail, value } }),
    );
}
export function range(days: number, end: Date) {
  const since = new Date(end.getTime() - days * 86400000);
  return { since: since.toISOString(), until_at: end.toISOString() };
}
