import { submissionOrigin } from "@/lib/request-origin";
import { serverConfig } from "@/config/server";
import { localEnabled } from "@/lib/local-account";
import { receiveLocal } from "@/lib/local-inbox";
import { issueReceipt } from "@/lib/receipt";
import { NextResponse } from "next/server";
import { limited } from "@/lib/supabase/server";
import { inquiry } from "@/lib/validation";
import { siteConfig } from "@/data/portfolio";
export async function POST(req: Request) {
  const local = await localEnabled();
  const origin = submissionOrigin(req.headers, siteConfig.url);
  if (!origin)
    return new Response("Please submit the form from the portfolio.", {
      status: 403,
    });
  const result = (code: string) =>
    NextResponse.redirect(new URL("/contact?inquiry=" + code, origin), 303);
  if (
    !req.headers
      .get("content-type")
      ?.startsWith("application/x-www-form-urlencoded") ||
    Number(req.headers.get("content-length") || 0) > 32000
  )
    return result("invalid");
  try {
    const reader = req.body?.getReader();
    if (!reader) return result("invalid");
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 32000) {
        await reader.cancel();
        return result("invalid");
      }
      chunks.push(value);
    }
    const params = new URLSearchParams(Buffer.concat(chunks).toString("utf8"));
    const fields = inquiry.safeParse(Object.fromEntries(params));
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
    if (error) {
      console.error("Inbox insert failed", error.code);
      return result("unavailable");
    }
    const res = result("received");
    if (
      /(?:^|; )nx-consent=(session|returning)(?:;|$)/.test(
        req.headers.get("cookie") || "",
      )
    )
      res.cookies.set("nx-received", issueReceipt(serverConfig.serviceKey!), {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 60,
        path: "/",
      });
    return res;
  } catch {
    return result("unavailable");
  }
}
