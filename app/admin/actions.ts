"use server";
import { passwordChange, verifiedChange } from "@/lib/password-change";
import { requireReset } from "@/lib/supabase/recovery";
import {projectSlug} from "@/lib/project-slug";
import {localEnabled, signInLocal} from "@/lib/local-account";
import { admin, configured, limited, session, visitor } from "@/lib/supabase/server";
import { sections, section } from "@/lib/sections";
import { siteConfig } from "@/data/portfolio";
import { link } from "@/lib/validation";
import { planetSchema } from "@/lib/planet";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";

import { z } from "zod";
import { prepareUpload } from "@/lib/upload";

export async function login(f: FormData) {
  if(await localEnabled()) redirect(await signInLocal(f) ? "/admin/local" : "/admin/login?notice=failed");
  const email = z.email().safeParse(f.get("email"));
  if (!email.success || !configured || !(await limited("login", 10, 900)))
    redirect("/admin/login?notice=failed");
  const db = await session();
  if (f.get("intent") === "recover") {
    if (!(await limited("recover", 10, 3600)))
      redirect("/admin/login?notice=limited");
    await db.auth.resetPasswordForEmail(email.data, {
      redirectTo: siteConfig.url + "/admin/recover",
    });
    redirect("/admin/login?notice=otp-sent&email=" + encodeURIComponent(email.data));
  }
  const { error } = await db.auth.signInWithPassword({
    email: email.data,
    password: String(f.get("password")),
  });
  if (error || (await db.rpc("is_admin")).data !== true) {
    await db.auth.signOut({ scope: "local" });
    redirect("/admin/login?notice=failed");
  }
  redirect("/admin");
}
export async function requestResetLink(f: FormData) {
  const email = z.email().safeParse(f.get("email"));
  if (!email.success || !configured)
    redirect("/admin/login?mode=link&notice=failed");
  if (!(await limited("recover", 10, 3600)))
    redirect("/admin/login?mode=link&notice=limited");
  const db = await session();
  const { error } = await db.auth.resetPasswordForEmail(email.data, {
    redirectTo: siteConfig.url + "/admin/recover",
  });
  if (error) {
    redirect("/admin/login?mode=link&notice=send-failed");
  }
  redirect(
    "/admin/login?mode=link&notice=link-sent&email=" +
      encodeURIComponent(email.data),
  );
}
export async function requestOtp(f: FormData) {
  const email = z.email().safeParse(f.get("email"));
  if (!email.success || !configured)
    redirect("/admin/login?mode=otp&notice=failed");
  if (!(await limited("recover", 10, 3600)))
    redirect("/admin/login?mode=otp&notice=limited");
  const db = await session();
  const { error } = await db.auth.resetPasswordForEmail(email.data, {
    redirectTo: siteConfig.url + "/admin/recover",
  });
  if (error) {
    redirect("/admin/login?mode=otp&notice=send-failed");
  }
  redirect(
    "/admin/login?mode=otp&notice=otp-sent&email=" +
      encodeURIComponent(email.data),
  );
}
export async function resetWithOtp(f: FormData) {
  if (!configured) redirect("/admin/login?notice=failed&mode=otp");
  if (!(await limited("verify_otp", 10, 900)))
    redirect("/admin/login?notice=limited&mode=otp");
  const parsed = z
    .object({
      email: z.email(),
      otp: z.string().trim().regex(/^[0-9]{6,8}$/),
      password: z.string().min(12).max(128),
      confirm_password: z.string().min(12).max(128),
    })
    .safeParse({
      email: f.get("email"),
      otp: f.get("otp"),
      password: f.get("password"),
      confirm_password: f.get("confirm_password"),
    });
  if (!parsed.success)
    redirect("/admin/login?notice=otp-format&mode=otp");
  if (parsed.data.password !== parsed.data.confirm_password)
    redirect("/admin/login?notice=password-mismatch&mode=otp");
  const db = await session();
  const { data, error } = await db.auth.verifyOtp({
    email: parsed.data.email.trim().toLowerCase(),
    token: parsed.data.otp,
    type: "recovery",
  });
  if (error || !data.session) {
    redirect("/admin/login?notice=otp-expired&mode=otp");
  }
  const { data: isAdmin } = await db.rpc("is_admin");
  if (isAdmin !== true) {
    await db.auth.signOut({ scope: "local" });
    redirect("/admin/login?notice=otp-invalid&mode=otp");
  }
  const updated = await db.auth.updateUser({ password: parsed.data.password });
  await db.auth.signOut({ scope: "local" });
  if (updated.error) {
    const weak = /password|length|characters|weak/i.test(updated.error.message);
    redirect(
      "/admin/login?notice=" +
        (weak ? "password-weak" : "failed") +
        "&mode=otp",
    );
  }
  redirect("/admin/login?notice=reset-done");
}
export async function logout() {
  const db = await session();
  await db.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}
export async function updateRecoveredPassword(f: FormData) {
  const { db } = await admin();
  const parsed = z
    .object({
      password: z.string().min(12).max(128),
      confirm_password: z.string().min(12).max(128),
    })
    .safeParse({
      password: f.get("password"),
      confirm_password: f.get("confirm_password"),
    });
  if (!parsed.success) redirect("/admin/reset-password?notice=format");
  if (parsed.data.password !== parsed.data.confirm_password)
    redirect("/admin/reset-password?notice=mismatch");
  if (!(await limited("reset_password", 10, 900)))
    redirect("/admin/login?notice=limited");
  await requireReset(db, true);
  const { error } = await db.auth.updateUser({ password: parsed.data.password });
  if (error) redirect("/admin/login?mode=link&notice=failed");
  await db.auth.signOut({ scope: "local" });
  redirect("/admin/login?notice=reset-done");
}
export async function password(f: FormData) {
  const { db, user } = await admin();
  const change = passwordChange(f);
  if (!change) redirect("/admin/account?notice=format");
  if (!(await limited("password-" + user.id, 5, 900)))
    redirect("/admin/account?notice=limited");
  if (!(await verifiedChange(visitor().auth, user, change)))
    redirect("/admin/account?notice=password-error");
  await db.auth.signOut({ scope: "global" });
  redirect("/admin/login?notice=reset-done");
}
export async function cleanupOrphans() {
  const { db } = await admin();
  const { data, error } = await db.rpc("orphan_storage_paths");
  if (error || !Array.isArray(data)) redirect("/admin/media?notice=failed");
  const paths = data
    .map((r: { path?: string }) => r.path)
    .filter((p): p is string => typeof p === "string" && /^[a-f0-9-]{36}\.(pdf|webp|png|jpg)$/.test(p));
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
 const result=await saveEditor(f);
 redirect(result.url);
}

export async function saveEditor(f:FormData) {
  const { db } = await admin();
  const area = String(f.get("area"));
  if (!section(area) || ["account", "activity"].includes(area))
    throw Error("Unknown resource");
  const table = sections[area];
  const back = "/admin/" + area;
  const id = f.get("id") ? uuid.parse(f.get("id")) : null;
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
    if (result.error) {databaseCode=result.error.code;throw Error("Write failed");}
  };
  let visibility = action==="delete"?"deleted":area==="inquiries"||area==="universe"?"saved":String(raw.state);
  let publishedSlug="";
  let field="title";
  let databaseCode="";
  function urlValue(name:string){
    field=name;
    return optionalUrl.parse(String(raw[name]??"").trim());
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
      const slug=projectSlug(String(raw.slug||""))||projectSlug(String(raw.title||""));
      if(!slug)throw Error("Invalid slug");
      if(action==="publish")raw.state="published";
      if(action==="draft")raw.state="draft";
      const project = {
        ...fields(),
        slug: duplicate ? projectSlug(slug,71) + "-" + crypto.randomUUID().slice(0, 8) : slug,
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
          return value && rest.length ? [{ value, label: rest.join(" | ") }] : [];
        }),
        related_slugs: String(raw.related_slugs || "")
          .split(",")
          .map((x) => x.trim())
          .filter((x) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(x)),
      };
      if (duplicate) project.state = "draft";
      field="diagram";
      const edges = lines("diagram").map((s) =>
        z.tuple([title, title]).parse(s.split("->").map((x) => x.trim())),
      );
      field="features";
      const { error } = await db.rpc("save_project", {
        entry: project,
        existing: duplicate ? null : id,
        skills: z.array(uuid).parse(f.getAll("skills")),
        features: z.array(title).parse(lines("features")),
        edges,
      });
      if(error){databaseCode=error.code; throw Error("Project write failed")}
      visibility=project.state;
      if(visibility==="published")publishedSlug=project.slug;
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
    let error="Could not save. Check your fields and try again.";
    if (cause instanceof z.ZodError) {
      const issue=cause.issues[0];
      const key=String(issue.path[0]??field);
      error=["source","demo","video_url","url"].includes(key)
        ? "Use a full https:// address for "+key.replaceAll("_"," ")+", or leave it empty."
        : key==="diagram"?"Use one connection per line, like Browser -> API. You can also leave this blank."
        : "Check "+key.replaceAll("_"," ")+". "+issue.message;
    } else if (cause instanceof Error && cause.message==="Invalid slug") error="Enter an English project URL, for example school-portal.";
    else if(databaseCode){
      console.error("Portfolio write failed",area,databaseCode);
      error=area!=="projects"?"Database save failed ("+databaseCode+"). Check the entry and your admin permissions.":databaseCode==="23505"?"That project URL or a related entry already exists. Use a different URL and remove duplicate entries."
        :databaseCode==="42501"?"Publishing permission was denied. Check your admin account."
        :databaseCode==="PGRST202"?"The project save function is missing. Check the Supabase migrations."
        :"The database could not save this project ("+databaseCode+").";
    } else if(action==="delete")error="Confirm deletion and remove linked files before deleting.";
    return {url:back+"?notice=failed",error};
  }
  updateTag("public-portfolio");
  revalidatePath("/", "layout");
  const status=new URLSearchParams({notice:visibility});
  if(publishedSlug)status.set("slug",publishedSlug);
  return {url:back+"?"+status.toString(),error:""};
}
