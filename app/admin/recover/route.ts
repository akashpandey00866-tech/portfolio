import { session, configured } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  if (configured) {
    const db = await session();
    if (code && !(await db.auth.exchangeCodeForSession(code)).error) {
      redirect("/admin/reset-password");
    }
    if (
      tokenHash &&
      !(
        await db.auth.verifyOtp({
          type: "recovery",
          token_hash: tokenHash,
        })
      ).error
    ) {
      redirect("/admin/reset-password");
    }
  }
  redirect("/admin/login?notice=failed");
}
