import { localEnabled } from "@/lib/local-account";
import { receiveLocal } from "@/lib/local-inbox";
import { issueReceipt } from "@/lib/receipt";
import { NextResponse } from "next/server";
import { limited } from "@/lib/supabase/server";
import { inquiry } from "@/lib/validation";
import { siteConfig } from "@/data/portfolio";
export async function POST(req: Request) {
  const local = await localEnabled();
  const origin = local
    ? "http://127.0.0.1:3310"
    : new URL(siteConfig.url).origin;
  const result = (code: string) =>
    NextResponse.redirect(new URL("/contact?inquiry=" + code, origin), 303);
  if (
    req.headers.get("origin") !== origin ||
    !req.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded") ||
    Number(req.headers.get("content-length") || Infinity) > 32000
  )
    return result("invalid");
  try {
    const fields = inquiry.safeParse(Object.fromEntries(await req.formData()));
    if (!fields.success)
      return result(fields.error.issues[0].path[0]?.toString() || "invalid");
    if (local)
      return result(
        (await receiveLocal(fields.data)) ? "received" : "unavailable",
      );
    const db = await limited("inquiry", 10, 3600);
    if (!db) return result("unavailable");
    const { name, email, message } = fields.data;
    const { error } = await db
      .from("client_inquiries")
      .insert({ name, email, message });
    if (error) return result("unavailable");
    const res = result("received");
    if (
      /(?:^|; )nx-consent=(session|returning)(?:;|$)/.test(
        req.headers.get("cookie") || "",
      )
    )
      res.cookies.set(
        "nx-received",
        issueReceipt(process.env.SUPABASE_SERVICE_ROLE_KEY!),
        { httpOnly: true, sameSite: "lax", maxAge: 60, path: "/" },
      );
    return res;
  } catch {
    return result("unavailable");
  }
}
