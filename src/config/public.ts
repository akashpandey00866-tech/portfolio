// Keep static property access so Next can inline public values in browser builds.
export const publicConfig = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3300",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  sampleMode: process.env.NEXT_PUBLIC_SAMPLE_MODE !== "false",
} as const;
