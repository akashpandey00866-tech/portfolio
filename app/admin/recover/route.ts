import { session, configured } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code");
  if (
    configured &&
    code &&
    !(await (await session()).auth.exchangeCodeForSession(code)).error
  )
    redirect("/admin/account");
  redirect("/admin/login?notice=failed");
}
