// Run after next build. Never include configuration values in test output.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import env from "@next/env";

env.loadEnvConfig(process.cwd(), false);
const allowed = new Set([
  "NEXT_PUBLIC_SAMPLE_MODE", "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY",
]);
for (const key of Object.keys(process.env)) {
  if (key.startsWith("NEXT_PUBLIC_") && !allowed.has(key))
    throw Error("Review new browser setting " + key);
}
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (anon && !anon.startsWith("sb_publishable_")) {
  const payload = Buffer.from(anon.split(".")[1] ?? "", "base64url");
  if (!payload.length || JSON.parse(payload.toString()).role !== "anon")
    throw Error("Expected a public Supabase key");
}
const serverKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!serverKey) throw Error("Server key absent, cannot verify bundle separation");
function scan(dir) {
  let count = 0;
  for (const name of readdirSync(dir)) {
    const file = join(dir, name);
    if (statSync(file).isDirectory()) count += scan(file);
    else {
      const bytes = readFileSync(file);
      if (bytes.includes(serverKey) || bytes.includes("sb_secret_"))
        throw Error("Private key marker in " + file);
      count++;
    }
  }
  return count;
}
const count = scan(".next/static");
if (!count) throw Error("Build the application first");
console.log("Checked public configuration and", count, "static build files");
