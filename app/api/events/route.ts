import { batchSchema } from "@/lib/analytics";
import { verifyReceipt } from "@/lib/receipt";
import { configured, limited, visitor } from "@/lib/supabase/server";
import { siteConfig } from "@/data/portfolio";
import { NextRequest, NextResponse } from "next/server";
export async function GET() {
  let enabled = false;
  try {
    if (configured && process.env.SUPABASE_SERVICE_ROLE_KEY)
      enabled =
        (await visitor().from("analytics_settings").select("enabled").single())
          .data?.enabled === true;
  } catch {}
  return NextResponse.json(
    { enabled },
    { headers: { "Cache-Control": "no-store" } },
  );
}
export async function POST(req: NextRequest) {
  const done = (status = 204) => new NextResponse(null, { status });
  const consent = req.cookies.get("nx-consent")?.value;
  const ua = req.headers.get("user-agent") || "";
  if (
    !configured ||
    !["session", "returning"].includes(consent || "") ||
    req.headers.get("origin") !== new URL(siteConfig.url).origin ||
    req.headers.get("sec-gpc") === "1" ||
    !ua ||
    /bot|spider|crawler|headless|preview/i.test(ua) ||
    req.cookies
      .getAll()
      .some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"))
  )
    return done();
  if (
    Number(req.headers.get("content-length") || Infinity) > 20000 ||
    req.headers.get("content-type") !== "application/json"
  )
    return done(400);
  try {
    const parsed = batchSchema.safeParse(await req.json());
    if (!parsed.success) return done(400);
    const { events, sid, visitor: vid, source, device } = parsed.data;
    const db = await limited("analytics", 300);
    if (!db) return done(429);
    const paths = new Set(
      events.map((e) => e.page).filter((p) => p.startsWith("/projects/")),
    );
    if (paths.size) {
      const { data } = await visitor()
        .from("projects")
        .select("slug")
        .eq("state", "published")
        .in(
          "slug",
          Array.from(paths, (p) => p.slice(10)),
        );
      if (!data || data.length !== paths.size) return done(400);
    }
    const browser = /Edg\//.test(ua)
      ? "Edge"
      : /Firefox|FxiOS/.test(ua)
        ? "Firefox"
        : /Chrome|CriOS/.test(ua)
          ? "Chrome"
          : /Safari/.test(ua)
            ? "Safari"
            : "Other";
    const code = process.env.TRUSTED_COUNTRY_HEADER
      ? req.headers.get(process.env.TRUSTED_COUNTRY_HEADER)
      : null;
    const country = code && /^[A-Z]{2}$/.test(code) ? code : "Unknown";
    const receipt = verifyReceipt(
      req.cookies.get("nx-received")?.value || "",
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );
    const batch = events
      .filter((e) => e.kind !== "inquiry" || receipt)
      .map((e) => ({
        ...e,
        id: e.kind === "inquiry" && receipt ? receipt : e.id,
        sid,
        visitor: consent === "returning" ? vid : null,
        source,
        device,
        browser,
        country,
      }));
    const { error } = await db.rpc("analytics_ingest", { batch });
    const res = done(error ? 503 : 204);
    if (receipt && events.some((e) => e.kind === "inquiry"))
      res.cookies.delete("nx-received");
    return res;
  } catch {
    return done(400);
  }
}
