"use server";
import { passwordChange, verifiedChange } from "@/lib/password-change";
import { allowReset, requireReset } from "@/lib/supabase/recovery";
import { localEnabled, signInLocal } from "@/lib/local-account";
import {
  admin,
  configured,
  requireSecondFactor,
  limited,
  session,
  visitor,
} from "@/lib/supabase/server";
import { siteConfig } from "@/data/portfolio";
import { redirect } from "next/navigation";

import { z } from "zod";

export async function login(f: FormData) {
  if (await localEnabled())
    redirect(
      (await signInLocal(f)) ? "/admin/local" : "/admin/login?notice=failed",
    );
  const email = z.email().safeParse(f.get("email"));
  if (
    !email.success ||
    !configured ||
    !(await limited("login", 10, 900, email.data))
  )
    redirect("/admin/login?notice=failed");
  const db = await session();
  const { data, error } = await db.auth.signInWithPassword({
    email: email.data,
    password: String(f.get("password")),
  });
  if (data.user) await requireSecondFactor(db, data.user);
  if (error || (await db.rpc("is_admin")).data !== true) {
    await db.auth.signOut({ scope: "local" });
    redirect("/admin/login?notice=failed");
  }
  redirect("/admin");
}
async function requestRecovery(f: FormData, mode: "otp" | "link") {
  const email = z.email().safeParse(f.get("email"));
  const base = "/admin/login?mode=" + mode + "&notice=";
  if (!email.success || !configured) redirect(base + "failed");
  if (!(await limited("recover", 10, 3600, email.data)))
    redirect(base + "limited");
  const db = await session();
  const { error } = await db.auth.resetPasswordForEmail(email.data, {
    redirectTo: siteConfig.url + "/admin/recover",
  });
  if (error) redirect(base + "send-failed");
  redirect(base + mode + "-sent&email=" + encodeURIComponent(email.data));
}
export async function requestResetLink(f: FormData) {
  return requestRecovery(f, "link");
}
export async function requestOtp(f: FormData) {
  return requestRecovery(f, "otp");
}
export async function resetWithOtp(f: FormData) {
  if (!configured) redirect("/admin/login?notice=failed&mode=otp");
  const parsed = z
    .object({
      email: z.email(),
      otp: z
        .string()
        .trim()
        .regex(/^[0-9]{6,8}$/),
      password: z.string().min(12).max(128),
      confirm_password: z.string().min(12).max(128),
    })
    .safeParse({
      email: f.get("email"),
      otp: f.get("otp"),
      password: f.get("password"),
      confirm_password: f.get("confirm_password"),
    });
  if (!parsed.success) redirect("/admin/login?notice=otp-format&mode=otp");
  if (!(await limited("verify_otp", 10, 900, parsed.data.email)))
    redirect("/admin/login?notice=limited&mode=otp");
  if (parsed.data.password !== parsed.data.confirm_password)
    redirect("/admin/login?notice=password-mismatch&mode=otp");
  const db = await session();
  const { data, error } = await db.auth.verifyOtp({
    email: parsed.data.email.trim().toLowerCase(),
    token: parsed.data.otp,
    type: "recovery",
  });
  if (error || !data.session) {
    redirect("/admin/login?notice=otp-expired&mode=otp");
  }
  if (
    data.user?.factors?.some(
      (f) => f.status === "verified" && f.factor_type === "totp",
    )
  ) {
    await allowReset(db);
    await requireSecondFactor(db, data.user, true);
  }
  const { data: isAdmin } = await db.rpc("is_admin");
  if (isAdmin !== true) {
    await db.auth.signOut({ scope: "local" });
    redirect("/admin/login?notice=otp-invalid&mode=otp");
  }
  const updated = await db.auth.updateUser({ password: parsed.data.password });
  await db.auth.signOut({ scope: "local" });
  if (updated.error) {
    const weak = /password|length|characters|weak/i.test(updated.error.message);
    redirect(
      "/admin/login?notice=" +
        (weak ? "password-weak" : "failed") +
        "&mode=otp",
    );
  }
  redirect("/admin/login?notice=reset-done");
}
export async function logout() {
  const db = await session();
  await db.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}
export async function updateRecoveredPassword(f: FormData) {
  const { db, user } = await admin();
  const parsed = z
    .object({
      password: z.string().min(12).max(128),
      confirm_password: z.string().min(12).max(128),
    })
    .safeParse({
      password: f.get("password"),
      confirm_password: f.get("confirm_password"),
    });
  if (!parsed.success) redirect("/admin/reset-password?notice=format");
  if (parsed.data.password !== parsed.data.confirm_password)
    redirect("/admin/reset-password?notice=mismatch");
  if (!(await limited("reset_password", 10, 900, user.id)))
    redirect("/admin/login?notice=limited");
  await requireReset(db, true);
  const { error } = await db.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) redirect("/admin/login?mode=link&notice=failed");
  await db.auth.signOut({ scope: "local" });
  redirect("/admin/login?notice=reset-done");
}
export async function password(f: FormData) {
  const { db, user } = await admin();
  const change = passwordChange(f);
  if (!change) redirect("/admin/account?notice=format");
  if (!(await limited("password", 5, 900, user.id)))
    redirect("/admin/account?notice=limited");
  if (!(await verifiedChange(visitor().auth, user, change, db.auth)))
    redirect("/admin/account?notice=password-error");
  await db.auth.signOut({ scope: "global" });
  redirect("/admin/login?notice=reset-done");
}
