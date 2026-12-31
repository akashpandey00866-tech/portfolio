"use server";
import { redirect } from "next/navigation";
import { invalidatePortfolio } from "@/lib/portfolio-cache";
import { admin } from "@/lib/supabase/server";
import { studioId, studioSchema } from "@/lib/studio-home";
export async function publishHome(form: FormData) {
  const { db } = await admin();
  const urls = form.getAll("url");
  const links = form
    .getAll("label")
    .map((label, i) => ({ label, url: urls[i] }))
    .filter((r) => r.label || r.url);
  const result = studioSchema.safeParse({ ...Object.fromEntries(form), links });
  if (!result.success) redirect("/admin/home?notice=invalid");
  const { error } = await db.from("site_settings").upsert({
    id: studioId,
    title: "Portfolio homepage",
    body: JSON.stringify(result.data),
    state: "published",
  });
  if (error) redirect("/admin/home?notice=error");
  invalidatePortfolio();
  redirect("/admin/home?notice=saved");
}
