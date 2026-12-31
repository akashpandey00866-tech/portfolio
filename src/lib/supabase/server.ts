import { serverConfig } from "@/config/server";
import { publicConfig } from "@/config/public";
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac } from "node:crypto";
const url = publicConfig.supabaseUrl,
  key = publicConfig.anonKey,
  secret = serverConfig.serviceKey;
export const configured = !!(url && key);
const options = {
  auth: { autoRefreshToken: false, persistSession: false },
  global: {
    fetch: (input: RequestInfo | URL, init?: RequestInit) =>
      fetch(input, { ...init, cache: "no-store" }),
  },
};
export function visitor() {
  return createClient(url!, key!, options);
}
export async function session() {
  const jar = await cookies();
  return createServerClient(url!, key!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(list) {
        try {
          for (const c of list) jar.set(c.name, c.value, c.options);
        } catch {
          /* Server components cannot refresh cookies */
        }
      },
    },
  });
}
export async function admin() {
  if (!configured) redirect("/admin/login");
  const db = await session();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user || (await db.rpc("is_admin")).data !== true)
    redirect("/admin/login");
  return { db, user };
}
export async function limited(scope: string, max: number, windowSeconds = 600) {
  if (!configured || !secret) return null;
  const h = await headers(),
    rawIp = serverConfig.trustedIpHeader
      ? h.get(serverConfig.trustedIpHeader)
      : null;
  const ip = rawIp?.split(",")[0]?.trim() || null;
  const bucket_id = createHmac("sha256", secret)
    .update(scope + ":" + windowSeconds + ":" + (ip || "shared"))
    .digest("hex");
  const db = createClient(url!, secret, options);
  const { data } = await db.rpc("consume", {
    bucket_id,
    maximum: max,
    window_seconds: windowSeconds,
  });
  return data === true ? db : null;
}
