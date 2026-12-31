import { serverConfig } from "@/config/server";
import { publicConfig } from "@/config/public";
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { rateBuckets } from "../rate-buckets";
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
export async function requireSecondFactor(
  db: Awaited<ReturnType<typeof session>>,
  user: import("@supabase/supabase-js").User,
  recovery = false,
) {
  if (
    !user.factors?.some(
      (f) => f.status === "verified" && f.factor_type === "totp",
    )
  )
    return;
  const { data } = await db.auth.getClaims();
  if (data?.claims.aal !== "aal2")
    redirect("/admin/verify" + (recovery ? "?reset=1" : ""));
}
export async function admin() {
  if (!configured) redirect("/admin/login");
  const db = await session();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (user) await requireSecondFactor(db, user);
  if (!user || (await db.rpc("is_admin")).data !== true)
    redirect("/admin/login");
  return { db, user };
}
export async function limited(
  scope: string,
  max: number,
  windowSeconds = 600,
  account?: string,
) {
  if (!configured || !secret) return null;
  const h = await headers(),
    rawIp = serverConfig.trustedIpHeader
      ? h.get(serverConfig.trustedIpHeader)
      : null;
  const db = createClient(url!, secret, options);
  for (const bucket of rateBuckets(
    secret,
    scope,
    windowSeconds,
    max,
    rawIp,
    account,
  )) {
    const { data, error } = await db.rpc("consume", bucket);
    if (error || data !== true) return null;
  }
  return db;
}
