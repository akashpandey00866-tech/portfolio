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

type Row = Tables["profiles"];
const fields = z.object({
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
  result.technologies = skillMap([], projects, []).map((s) =>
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
  if (!prior && (id !== "new" || single(key))) throw Error();
  const data = fields.parse({
    title: form.get("title"),
    body: form.get("body") ?? "",
    url: form.get("url") ?? "",
  });
  if (key === "socials" && !data.url) throw Error();
  if (key === "site_settings" && data.title === "SEO") throw Error();
  if (key === "technologies") {
    if (prior?.id.startsWith("tech-") && prior.title !== data.title)
      throw Error();
    const skills = skillMap([...rows.filter((r) => r !== prior), data], [], []);
    if (
      skills.length !== rows.length + Number(!prior) ||
      new Set(skills.map((x) => x.slug)).size !== skills.length
    )
      throw Error();
  }
  const saved = prior?.id ?? randomUUID();
  const path = ".nexora-local/entry-" + key + "-" + saved + ".json";
  const temp = path + "." + randomUUID() + ".tmp";
  await writeFile(temp, JSON.stringify(data), { flag: "wx" });
  await rename(temp, path);
  return saved;
}
