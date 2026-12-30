import "server-only";
import { headers } from "next/headers";
import { configured } from "./supabase/server";
export async function localEnabled() {
  if (
    configured ||
    process.env.NEXORA_LOOPBACK !== "1" ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )
    return false;
  const h = await headers();
  return h.get("host") === "127.0.0.1:3310";
}
