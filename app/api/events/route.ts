import { submissionOrigin } from "@/lib/request-origin";
import { legacyPage } from "@/lib/report-path";
import { serverConfig } from "@/config/server";
import { batchSchema } from "@/lib/analytics";
import { verifyReceipt } from "@/lib/receipt";
import { configured, limited, visitor } from "@/lib/supabase/server";
import { siteConfig } from "@/data/portfolio";
import { NextRequest, NextResponse } from "next/server";
export async function GET() {
  let enabled = false;
  try {
    if (configured && serverConfig.serviceKey)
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
  const done = (status = 204, result = status === 204 ? "skipped" : "failed") =>
    new NextResponse(null, {
      status,
      headers: { "X-Analytics-Result": result, "Cache-Control": "no-store" },
    });
  const consent = req.cookies.get("nx-consent")?.value;
  const ua = req.headers.get("user-agent") || "";
  if (
    !configured ||
    !["session", "returning"].includes(consent || "") ||
    !submissionOrigin(req.headers, siteConfig.url) ||
    req.headers.get("sec-gpc") === "1" ||
    !ua ||
    /bot|spider|crawler|headless|preview/i.test(ua) ||
    req.cookies.get("nx-owner-visits")?.value === "off"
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
    const code = serverConfig.trustedCountryHeader
      ? req.headers.get(serverConfig.trustedCountryHeader)
      : null;
    const country = code && /^[A-Z]{2}$/.test(code) ? code : "Unknown";
    const receipt = verifyReceipt(
      req.cookies.get("nx-received")?.value || "",
      serverConfig.serviceKey!,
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
    let { error } = await db.rpc("analytics_ingest", { batch });
    if (
      error?.code === "23514" &&
      error.message.includes("analytics_events_page_check")
    ) {
      const compatible = batch.map((event) => ({
        ...event,
        page: legacyPage(event.page),
      }));
      ({ error } = await db.rpc("analytics_ingest", { batch: compatible }));
    }
    if (error) console.error("Analytics write failed", error.code);
    if (error) return done(503);
    const view = batch.find((e) => e.kind === "page_view");
    if (view && req.cookies.get("nx-owner-visits")?.value === "on") {
      const check = await db
        .from("analytics_events")
        .select("id")
        .eq("id", view.id)
        .eq("sid", sid)
        .maybeSingle();
      if (check.error) return done(503);
      if (!check.data) return done();
    }
    const res = done(204, batch.length ? "saved" : "skipped");
    if (!error && receipt && events.some((e) => e.kind === "inquiry"))
      res.cookies.delete("nx-received");
    return res;
  } catch {
    return done(400);
  }
}
