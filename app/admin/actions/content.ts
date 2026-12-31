"use server";
import { projectSlug } from "@/lib/project-slug";
import { admin } from "@/lib/supabase/server";
import { sections, section } from "@/lib/sections";
import { link } from "@/lib/validation";
import { planetSchema } from "@/lib/planet";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { z } from "zod";
import { prepareUpload } from "@/lib/upload";

import { saveError } from "@/lib/admin/save-error";
import { invalidatePortfolio } from "@/lib/portfolio-cache";
export async function cleanupOrphans() {
  const { db } = await admin();
  const { data, error } = await db.rpc("orphan_storage_paths");
  if (error || !Array.isArray(data)) redirect("/admin/media?notice=failed");
  const paths = data
    .map((r: { path?: string }) => r.path)
    .filter(
      (p): p is string =>
        typeof p === "string" && /^[a-f0-9-]{36}\.(pdf|webp|png|jpg)$/.test(p),
    );
  if (paths.length) {
    const removed = await db.storage.from("portfolio").remove(paths);
    if (removed.error) redirect("/admin/media?notice=failed");
  }
  revalidatePath("/admin/media");
  redirect("/admin/media?notice=saved");
}
const state = z.enum(["draft", "published", "archived"]);
const title = z.string().trim().min(1).max(150);
const optionalUrl = z.union([link, z.literal("")]);
const uuid = z.uuid();
export async function save(f: FormData) {
  const result = await saveEditor(f);
  redirect(result.url);
}

export async function saveEditor(f: FormData) {
  const { db } = await admin();
  const area = String(f.get("area"));
  if (!section(area) || ["account", "activity"].includes(area))
    return {
      url: "/admin?notice=failed",
      error: "Choose a valid section and try again.",
    };
  const table = sections[area];
  const back = "/admin/" + area;
  const parsedId = uuid.nullable().safeParse(f.get("id") || null);
  if (!parsedId.success)
    return {
      url: back + "?notice=failed",
      error: "Reload the entry and try again.",
    };
  const id = parsedId.data;
  const action = f.get("intent");
  const raw = Object.fromEntries(f);
  const fields = () => ({
    title: title.parse(raw.title),
    state: state.parse(raw.state),
  });
  const body = () => z.string().trim().max(8000).parse(raw.body);
  const lines = (k: string) =>
    String(f.get(k) || "")
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);
  const store = async (values: Record<string, unknown>) => {
    const result = id
      ? await db.from(table).update(values).eq("id", id).select("id").single()
      : await db.from(table).insert(values).select("id").single();
    if (result.error) {
      databaseCode = result.error.code;
      throw Error("Write failed");
    }
  };
  let visibility =
    action === "delete"
      ? "deleted"
      : area === "inquiries" || area === "universe"
        ? "saved"
        : String(raw.state);
  let publishedSlug = "";
  let field = "title";
  let databaseCode = "";
  function urlValue(name: string) {
    field = name;
    return optionalUrl.parse(String(raw[name] ?? "").trim());
  }
  try {
    if (action === "delete" && id && raw.confirm) {
      if (area === "projects") {
        const { count, error } = await db
          .from("project_media")
          .select("*", { count: "exact", head: true })
          .eq("project_id", id);
        if (error || count) throw Error("Remove media first");
      }
      const { data, error } = await db
        .from(table)
        .delete()
        .eq("id", id)
        .select()
        .single();
      if (error) throw Error("Delete failed");
      if ((area === "resume" || area === "media") && data.path) {
        const result = await db.storage.from("portfolio").remove([data.path]);
        if (result.error) throw Error("Storage cleanup needed");
      }
    } else if (action === "delete") throw Error("Confirmation required");
    else if (area === "inquiries" && id) {
      await store({
        status: z.enum(["new", "active", "closed", "spam"]).parse(raw.status),
        notes: z.string().max(5000).parse(raw.notes),
      });
    } else if (area === "universe") {
      const settings = planetSchema.parse(JSON.parse(String(raw.settings)));
      const { error } = await db
        .from(table)
        .upsert(
          { project_id: uuid.parse(raw.project_id), settings },
          { onConflict: "project_id" },
        );
      if (error) throw Error();
    } else if (area === "projects") {
      const duplicate = action === "duplicate";
      const slug =
        projectSlug(String(raw.slug || "")) ||
        projectSlug(String(raw.title || ""));
      if (!slug) throw Error("Invalid slug");
      if (action === "publish") raw.state = "published";
      if (action === "draft") raw.state = "draft";
      const project = {
        ...fields(),
        slug: duplicate
          ? projectSlug(slug, 71) + "-" + crypto.randomUUID().slice(0, 8)
          : slug,
        body: body(),
        featured: !!raw.featured,
        category_id: raw.category_id ? uuid.parse(raw.category_id) : null,
        demo: urlValue("demo"),
        source: urlValue("source"),
        ...z
          .object({
            seo: z.string().max(300),
            challenge: z.string().max(4000),
            outcome: z.string().max(4000),
            role: z.string().max(150).optional().default(""),
            timeline: z.string().max(120).optional().default(""),
            team: z.string().max(200).optional().default(""),
            problem: z.string().max(4000).optional().default(""),
            solution: z.string().max(4000).optional().default(""),
            approach_summary: z.string().max(4000).optional().default(""),
            process: z.string().max(4000).optional().default(""),
            challenge_solution: z.string().max(4000).optional().default(""),
            db_architecture: z.string().max(4000).optional().default(""),
            future_improvements: z.string().max(4000).optional().default(""),
          })
          .parse(raw),
        video_url: urlValue("video_url"),
        metrics: lines("metrics").flatMap((line) => {
          const [value, ...rest] = line.split("|").map((x) => x.trim());
          return value && rest.length
            ? [{ value, label: rest.join(" | ") }]
            : [];
        }),
        related_slugs: String(raw.related_slugs || "")
          .split(",")
          .map((x) => x.trim())
          .filter((x) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(x)),
      };
      if (duplicate) project.state = "draft";
      field = "diagram";
      const edges = lines("diagram").map((s) =>
        z.tuple([title, title]).parse(s.split("->").map((x) => x.trim())),
      );
      field = "features";
      const { error } = await db.rpc("save_project", {
        entry: project,
        existing: duplicate ? null : id,
        skills: z.array(uuid).parse(f.getAll("skills")),
        features: z.array(title).parse(lines("features")),
        edges,
      });
      if (error) {
        databaseCode = error.code;
        throw Error("Project write failed");
      }
      visibility = project.state;
      if (visibility === "published") publishedSlug = project.slug;
    } else if (area === "media" || area === "resume") {
      if (id) await store(fields());
      else {
        const values = fields();
        const project_id =
          area === "media" ? uuid.parse(raw.project_id) : undefined;
        const file = raw.file;
        if (!(file instanceof File)) throw Error();
        const bytes = await prepareUpload(file, area);
        const path =
          crypto.randomUUID() + (area === "media" ? ".webp" : ".pdf");
        const bucket = db.storage.from("portfolio");
        if (
          (
            await bucket.upload(path, bytes, {
              contentType: area === "media" ? "image/webp" : "application/pdf",
            })
          ).error
        )
          throw Error();
        try {
          await store({ ...values, path, project_id });
        } catch {
          await bucket.remove([path]);
          throw Error();
        }
      }
    } else {
      const values = fields();
      if (area === "seo") values.title = "SEO";
      if (area === "settings" && values.title === "SEO") throw Error();
      await store({ ...values, body: body(), url: urlValue("url") });
    }
  } catch (cause) {
    const error = saveError(cause, area, field, databaseCode, action);
    return { url: back + "?notice=failed", error };
  }
  invalidatePortfolio();
  const status = new URLSearchParams({ notice: visibility });
  if (publishedSlug) status.set("slug", publishedSlug);
  return { url: back + "?" + status.toString(), error: "" };
}
