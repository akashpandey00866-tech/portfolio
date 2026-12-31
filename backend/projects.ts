import { InputError } from "../src/lib/input-error.ts";
import { newProject } from "../src/lib/blank-project.ts";
import { link } from "../src/lib/validation.ts";

import { readdir, readFile, rename, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { projects, type Project } from "../src/data/portfolio.ts";
import { planetFor, planetSchema } from "../src/lib/planet.ts";

import { prepareUpload } from "../src/lib/upload.ts";

const schema = z.object({
  source: z.union([z.literal(""), link.max(1500)]).optional(),
  hidden: z.boolean().optional(),
  featured: z.boolean().optional(),
  tagline: z.string().trim().max(180).optional(),
  approach: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(140),
        detail: z.string().trim().min(1).max(2000),
      }),
    )
    .max(16)
    .optional(),
  slug: z
    .string()
    .refine(
      (value) =>
        projects.some((p) => p.slug === value) ||
        /^work-[a-f0-9-]{36}$/.test(value),
    ),
  title: z.string().trim().min(1).max(120),
  summary: z.string().trim().min(1).max(2000),
  challenge: z.string().trim().max(3000),
  outcome: z.string().trim().max(3000),
  symbol: planetSchema.shape.symbol,
  category: z.string().trim().min(1).max(60).optional(),
  stack: z.array(z.string().max(50)).max(40).optional(),
  pages: z.array(z.uuid()).default([]),
  demo: z.union([z.literal(""), link.max(1500)]).optional(),
  image: z.string().uuid().optional(),
});
async function schoolCover() {
  const raw = await readFile(".nexora-local/aether-studio.json", "utf8").catch(
    () => null,
  );
  if (!raw) return;
  const old = JSON.parse(raw);
  if (old.title?.toLowerCase() === "school portal")
    return z.uuid().safeParse(old.image).data;
}
export async function localProjects(): Promise<Project[]> {
  const files = new Set(await readdir(".nexora-local"));
  const added = Array.from(files)
    .filter((f) => /^work-[a-f0-9-]{36}\.json$/.test(f))
    .map((f) => newProject(f.slice(0, -5)));
  return Promise.all(
    [...projects, ...added].map(async (p) => {
      if (!files.has(p.slug + ".json")) {
        // The original School Portal upload used the old demo slug.
        if (p.slug === "school-portal" && files.has("aether-studio.json")) {
          const image = await schoolCover();
          if (image) return { ...p, cover: "/local-cover/" + image };
        }
        return p;
      }
      const saved = await readFile(
        ".nexora-local/" + p.slug + ".json",
        "utf8",
      ).catch(() => null);
      if (!saved) return p;
      const { image, symbol, pages, demo, source, ...data } = schema.parse(
        JSON.parse(saved),
      );
      const cover = image ? "/local-cover/" + image : p.cover;
      return {
        ...p,
        ...data,
        category: data.category ?? p.category,
        stack: data.stack ?? p.stack,
        cover,
        media: [cover, ...pages.map((id) => "/local-cover/" + id)],
        links: [
          ...p.links.filter(
            (l) => (l.kind === "code" ? source : demo) === undefined,
          ),
          ...(source
            ? [
                {
                  kind: "code" as const,
                  label: "View code on GitHub",
                  href: source,
                },
              ]
            : []),
          ...(demo
            ? [{ kind: "live" as const, label: "Live website", href: demo }]
            : []),
        ],
        overview: [data.summary],
        tagline: data.tagline || data.summary,
        planet: { ...planetFor(p.slug, p.category), symbol },
      };
    }),
  );
}
export async function updateLocal(form: FormData) {
  const slug =
    form.get("slug") === "new" ? "work-" + randomUUID() : form.get("slug");
  const stack = String(form.get("stack") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const details = form.getAll("stepDetail");
  const data = schema.parse({
    source: form.get("source") ?? undefined,
    hidden: form.has("hidden"),
    featured: form.has("featured"),
    tagline: form.get("tagline") ?? undefined,
    approach: form.has("steps")
      ? form
          .getAll("stepTitle")
          .map((title, i) => ({ title, detail: details[i] }))
          .filter((step) => step.title || step.detail)
      : undefined,
    slug,
    category: form.get("category"),
    demo: String(form.get("demo") ?? "").trim(),
    stack,
    title: form.get("title"),
    summary: form.get("summary"),
    challenge: form.get("challenge"),
    outcome: form.get("outcome"),
    symbol: form.get("symbol"),
  });
  const file = ".nexora-local/" + data.slug + ".json";
  const prior = await readFile(file, "utf8").catch(() => null);
  const previous = prior ? schema.parse(JSON.parse(prior)) : undefined;
  data.image =
    previous?.image ??
    (slug === "school-portal" ? await schoolCover() : undefined);
  const removed = new Set(form.getAll("removePage"));
  data.pages = (previous?.pages ?? []).filter((id) => !removed.has(id));
  const cover = form.get("cover");
  const uploads = [cover, ...form.getAll("pages")].filter(
    (f): f is File => f instanceof File && f.size > 0,
  );
  if (uploads.reduce((n, f) => n + f.size, 0) > 5242880)
    throw new InputError("Upload too large");
  const prepared = [];
  for (const upload of uploads) {
    const bytes = await prepareUpload(upload, "media");
    const id = randomUUID();
    prepared.push({ bytes, id });
    if (upload === cover || !data.image) data.image = id;
    else data.pages.push(id);
  }
  for (const { bytes, id } of prepared)
    await writeFile(".nexora-local/" + id + ".webp", bytes, { flag: "wx" });
  const temp = file + "." + randomUUID() + ".tmp";
  await writeFile(temp, JSON.stringify(data), { flag: "wx" });
  await rename(temp, file);
  return data.slug;
}
