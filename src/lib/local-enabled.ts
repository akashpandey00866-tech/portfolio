import { frontendAddress } from "@/config/local";
import { serverConfig } from "@/config/server";
import { publicConfig } from "@/config/public";
import "server-only";
import { headers } from "next/headers";
import { configured } from "./supabase/server";
export async function localEnabled() {
  if (
    configured ||
    !serverConfig.loopback ||
    publicConfig.supabaseUrl ||
    serverConfig.serviceKey
  )
    return false;
  const h = await headers();
  return h.get("host") === frontendAddress;
}
