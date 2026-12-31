"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { signedIn, endLocal } from "@/lib/local-account";
import { updateLocal } from "@/lib/local-projects";
import { saveContent, keys } from "@/lib/local-content";

export async function save(form: FormData) {
  if (!(await signedIn())) redirect("/admin/login");
  const key = keys.find((k) => k === form.get("section"));
  if (form.has("section") && !key) redirect("/admin/local?error=1");
  let id = String(form.get(key ? "id" : "slug"));
  const path = key
    ? "/admin/local?section=" + key + "&id="
    : "/admin/local?project=";
  try {
    id = key ? await saveContent(form) : await updateLocal(form);
  } catch {
    redirect(path + encodeURIComponent(id) + "&error=1");
  }
  revalidatePath("/", "layout");
  redirect(path + encodeURIComponent(id) + "&saved=1");
}
export async function signOut() {
  await endLocal();
  redirect("/admin/login");
}
