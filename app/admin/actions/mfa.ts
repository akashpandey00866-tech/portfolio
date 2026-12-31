"use server";
import { admin, limited } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
type Enrollment = { message: string; secret?: string; factorId?: string };
export async function enroll(
  _: Enrollment,
  form: FormData,
): Promise<Enrollment> {
  const { db, user } = await admin();
  if (
    user.factors?.some(
      (f) => f.status === "verified" && f.factor_type === "totp",
    )
  )
    return { message: "Authenticator already enabled." };
  if ((await db.rpc("admin_mfa_ready")).data !== true)
    return {
      message:
        "The database update for two-step verification is required first.",
    };
  if (!(await limited("enroll", 6, 900, user.id)))
    return { message: "Try again in 15 minutes." };
  const factorId = form.get("factor");
  if (typeof factorId === "string") {
    const code = String(form.get("code")).trim();
    if (
      /^[0-9]{6}$/.test(code) &&
      !(await db.auth.mfa.challengeAndVerify({ factorId, code })).error
    )
      redirect("/admin/account");
    return {
      message: "Check your authenticator code and try again.",
      factorId,
    };
  }
  const { data, error } = await db.auth.mfa.enroll({
    factorType: "totp",
    issuer: "Portfolio Studio",
  });
  if (error)
    return { message: "Setup failed. Check Supabase authenticator settings." };
  return {
    message: "Enter this setup key in your authenticator app. Keep it private.",
    secret: data.totp.secret,
    factorId: data.id,
  };
}
