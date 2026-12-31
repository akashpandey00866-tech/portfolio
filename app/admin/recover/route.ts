import { allowReset } from "@/lib/supabase/recovery";
import { session, configured } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  if (configured) {
    const db = await session();
    const exchange = code ? await db.auth.exchangeCodeForSession(code) : null;
    if (exchange && "redirectType" in exchange.data && exchange.data.redirectType === "recovery" && exchange.data.session) {
      await allowReset(db);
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
      await allowReset(db);
      redirect("/admin/reset-password");
    }
  }
  redirect("/admin/login?notice=failed");
}
