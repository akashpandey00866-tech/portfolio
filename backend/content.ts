import { InputError } from "../src/lib/input-error.ts";
import { prepareUpload } from "../src/lib/upload.ts";
import { identityDefaults, type Identity } from "../src/lib/local-sections.ts";
import {
  sections,
  keys,
  personalNotes,
  single,
  type Section,
} from "../src/lib/local-sections.ts";

import { readFile, writeFile, rename, readdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { siteConfig, type Project } from "../src/data/portfolio.ts";
import { link } from "../src/lib/validation.ts";

import { skillMap } from "../src/lib/skills.ts";
import type { Tables } from "../src/lib/supabase/database";

type Row = Tables["profiles"] & {
  identity?: Identity;
  concepts?: string;
  example?: string;
};
const fields = z.object({
  hidden: z.boolean().optional(),
  resume: z.uuid().optional(),
  concepts: z.string().trim().max(1000).optional(),
  example: z.string().trim().max(1000).optional(),
  identity: z
    .object({
      brand: z.string().trim().min(1).max(28),
      role: z.string().trim().min(1).max(60),
      location: z.string().trim().min(1).max(80),
      pitch: z.string().trim().min(1).max(160),
      portrait: z.union([z.literal(""), z.uuid()]),
    })
    .optional(),
  title: z.string().trim().min(1).max(100),
  body: z.string().trim().max(4000),
  url: z.union([z.literal(""), link.max(1000)]),
});
function entry(id: string, title: string, body = "", url = ""): Row {
  return {
    id,
    title,
    body,
    url: url || null,
    path: null,
    state: "published",
    created_at: "",
    updated_at: "",
  };
}
export async function localContent(projects: Project[]) {
  const result: Record<string, Row[]> = {};
  result.home = [
    entry(
      "main",
      siteConfig.name,
      "I’m Akash Pandey, a second-year B.Tech student at AKTU in Ghaziabad. Choose a planet to explore my work.",
    ),
  ];
  result.contact = [entry("main", "Contact me")];
  result.profiles = [
    entry(
      "main",
      siteConfig.name,
      siteConfig.role +
        " - " +
        siteConfig.location +
        ". I built a school portal where teachers manage records and students check results. I used React, Node.js, Express and Cloud Firestore.",
    ),
  ];
  result.socials = [
    ...siteConfig.socials,
    {
      label: "School portal",
      href: "https://github.com/akashpandey00866-tech/schoolportal",
    },
  ].map((x, i) => entry("link-" + i, x.label, "", x.href));
  for (const [key, body] of Object.entries(personalNotes))
    result[key] = [entry("main", sections[key as Section][0], body)];
  result.technologies = skillMap([], projects, [], true).map((s) =>
    entry("tech-" + Buffer.from(s.name.toLowerCase()).toString("hex"), s.name),
  );
  const files = (await readdir(".nexora-local"))
    .filter((f) => /^entry-[a-z_]+-[a-z0-9-]+\.json$/.test(f))
    .sort();
  const rows = await Promise.all(
    files.map(async (f) =>
      fields.parse(JSON.parse(await readFile(".nexora-local/" + f, "utf8"))),
    ),
  );
  files.forEach((f, i) => {
    const key = keys.find((k) => f.startsWith("entry-" + k + "-"));
    if (!key) return;
    const id = f.slice(key.length + 7, -5);
    const list = result[key],
      index = list.findIndex((r) => r.id === id);
    const { title, body, url } = rows[i];
    const row = entry(id, title, body, url);
    if (rows[i].hidden && !single(key)) row.state = "draft";
    if (key === "resumes" && rows[i].resume) row.path = rows[i].resume + ".pdf";
    if (key === "technologies") {
      row.concepts = rows[i].concepts;
      row.example = rows[i].example;
    }
    if (key === "home") row.identity = rows[i].identity;
    if (key === "technologies" && index < 0) {
      const match = list.findIndex(
        (r) => r.title.toLowerCase() === title.toLowerCase(),
      );
      if (match >= 0) {
        list[match] = row;
        return;
      }
    }
    if (index < 0) list.push(row);
    else list[index] = row;
  });
  return result;
}
export async function saveContent(
  key: Section,
  id: string,
  form: FormData,
  projects: Project[],
) {
  const rows = (await localContent(projects))[key];
  const prior = rows.find((r) => r.id === id);
  if (!prior && (id !== "new" || single(key))) throw new InputError();
  const identity = prior?.identity ?? identityDefaults;
  const data = fields.parse({
    hidden: !single(key) && form.has("hidden"),
    concepts:
      key === "technologies" ? (form.get("concepts") ?? undefined) : undefined,
    example:
      key === "technologies" ? (form.get("example") ?? undefined) : undefined,
    identity:
      key === "home"
        ? {
            brand: form.get("brand") ?? identity.brand,
            role: form.get("role") ?? identity.role,
            location: form.get("location") ?? identity.location,
            pitch: form.get("pitch") ?? identity.pitch,
            portrait: form.has("resetPhoto") ? "" : identity.portrait,
          }
        : undefined,
    title: form.get("title"),
    body: form.get("body") ?? "",
    url: form.get("url") ?? "",
  });
  if (key === "socials" && !data.url) throw new InputError();
  if (key === "site_settings" && data.title === "SEO") throw new InputError();
  if (key === "technologies") {
    if (prior?.id.startsWith("tech-") && prior.title !== data.title)
      throw new InputError();
    const skills = skillMap([...rows.filter((r) => r !== prior), data], [], []);
    if (
      skills.length !== rows.length + Number(!prior) ||
      new Set(skills.map((x) => x.slug)).size !== skills.length
    )
      throw new InputError();
  }
  const photo = form.get("portrait");
  if (data.identity && photo instanceof File && photo.size) {
    const bytes = await prepareUpload(photo, "media");
    data.identity.portrait = randomUUID();
    await writeFile(
      ".nexora-local/" + data.identity.portrait + ".webp",
      bytes,
      { flag: "wx" },
    );
  }
  if (key === "resumes") {
    const file = form.get("pdf");
    if (file instanceof File && file.size) {
      const bytes = await prepareUpload(file, "resume");
      data.resume = randomUUID();
      await writeFile(".nexora-local/" + data.resume + ".pdf", bytes, {
        flag: "wx",
      });
    } else if (prior?.path && !form.has("removePdf"))
      data.resume = prior.path.slice(0, -4);
  }
  const saved = prior?.id ?? randomUUID();
  const path = ".nexora-local/entry-" + key + "-" + saved + ".json";
  const temp = path + "." + randomUUID() + ".tmp";
  await writeFile(temp, JSON.stringify(data), { flag: "wx" });
  await rename(temp, path);
  return saved;
}
