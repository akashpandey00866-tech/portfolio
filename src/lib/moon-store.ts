import "server-only";
import { api } from "./api";
import { z } from "zod";
import { moons, moonSettingsId, type Moon } from "./moons";
import { localEnabled, signedIn } from "./local-account";
import { admin } from "./supabase/server";

const schema = z
  .array(
    z.object({
      name: z.string().trim().min(1).max(32),
      fact: z.string().trim().min(1).max(240),
      visible: z.boolean(),
    }),
  )
  .length(moons.length);
function decode(raw: string): Moon[] {
  const data = schema.parse(JSON.parse(raw));
  return moons.map((moon, i) => ({ ...moon, ...data[i] }));
}
export async function readMoons(settings?: { id: string; body: string }[]) {
  const raw = (await localEnabled())
    ? await api<string | null>("/moons")
    : settings?.find((s) => s.id === moonSettingsId)?.body;
  if (raw)
    try {
      return decode(raw);
    } catch {
      return moons;
    }
  return moons;
}
export async function adminMoons() {
  if (await signedIn()) return readMoons();
  const { db } = await admin();
  const { data, error } = await db
    .from("site_settings")
    .select("id,body")
    .eq("id", moonSettingsId);
  if (error) throw Error("Could not load moon settings.");
  return readMoons(data);
}
export async function saveMoons(form: FormData) {
  const local = await signedIn();
  const session = local ? null : await admin();
  const result = schema.safeParse(
    moons.map((m, i) =>
      form.get("reset")
        ? m
        : {
            name: form.get("name" + i),
            fact: form.get("fact" + i),
            visible: form.has("visible" + i),
          },
    ),
  );
  if (!result.success) return false;
  const body = JSON.stringify(result.data);
  if (session) {
    const { error } = await session.db
      .from("site_settings")
      .upsert({
        id: moonSettingsId,
        title: "Orbit moons",
        body,
        state: "published",
      });
    return !error;
  }
  return api<boolean>("/moons", form);
}
