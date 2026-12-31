import { serverConfig } from "@/config/server";
import "server-only";
import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";

const key = "portfolio-reset";
const path = "/admin/reset-password";
const ttl = 600;

async function proof(db: SupabaseClient, expires: number) {
  const secret = serverConfig.serviceKey;
  const id = (await db.auth.getClaims()).data?.claims.session_id;
  if (!secret || !id) redirect("/admin/login?notice=failed");
  return createHmac("sha256", secret).update("reset:" + id + ":" + expires).digest("hex");
}

export async function allowReset(db: SupabaseClient) {
  const expires = Date.now() + ttl * 1000;
  const signature = await proof(db, expires);
  (await cookies()).set(key, expires + "." + signature, {
    path, httpOnly: true, sameSite: "lax", maxAge: ttl,
    secure: serverConfig.production,
  });
}

export async function requireReset(db: SupabaseClient, consume = false) {
  const jar = await cookies();
  const [raw, signature] = (jar.get(key)?.value ?? "").split(".");
  const expires = Number(raw);
  if (!Number.isSafeInteger(expires) || expires <= Date.now() ||
      signature !== await proof(db, expires)) redirect("/admin/login?notice=failed");
  if (consume) jar.set(key, "", {path, maxAge: 0});
}
