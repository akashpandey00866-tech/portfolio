import { requireReset } from "@/lib/supabase/recovery";
import { Signal } from "../signal";
import Link from "next/link";
import { redirect } from "next/navigation";
import { session, configured,requireSecondFactor } from "@/lib/supabase/server";
import { logout, updateRecoveredPassword } from "../actions/auth";
import { SubmitButton } from "../login/submit-button";

const notices: Record<string, string> = {
  mismatch: "New password and Confirm password do not match.",
  format: "Password must be at least 12 characters long.",
  weak: "Choose a stronger password with at least 12 characters.",
  failed: "Could not update password. Please request a fresh reset link.",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  if (!configured) redirect("/admin/login");
  const db = await session();
  const {
    data: { user },
  } = await db.auth.getUser();
  if(user)await requireSecondFactor(db,user,true);
  if (!user || (await db.rpc("is_admin")).data !== true) {
    redirect("/admin/login?notice=failed");
  }
  await requireReset(db);
  const { notice } = await searchParams;
  const errorText = notice ? notices[notice] ?? notices.failed : undefined;

  return (
    <div className="login-stage">
      <div className="login-orbit">
        <Signal />
        <span>Explore with me</span>
      </div>
      <main className="console signin-panel relative z-10 mx-auto my-auto w-full max-w-md rounded-2xl border border-red-200/20 bg-black/80 p-6 shadow-2xl">
        <header className="mb-5 space-y-2">
          <p className="eyebrow">Portfolio Studio</p>
          <h1>Set new password</h1>
          <p className="text-sm text-slate-300">
            Your reset link is verified. Choose a new password to secure your account.
          </p>
          {user.email && (
            <p className="inline-flex rounded-full border border-red-300/30 bg-red-950/40 px-3 py-1 text-xs text-red-200">
              ✓ Verified · {user.email}
            </p>
          )}
        </header>

        {errorText && (
          <p
            role="alert"
            className="mb-4 rounded-xl border border-rose-300/40 bg-rose-950/40 p-3 text-sm text-rose-100"
          >
            {errorText}
          </p>
        )}

        <form action={updateRecoveredPassword} className="fields space-y-4">
          <label>
            New Password (min 12 chars)
            <input
              name="password"
              type="password"
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              required
            />
          </label>
          <label>
            Confirm New Password
            <input
              name="confirm_password"
              type="password"
              minLength={12}
              maxLength={128}
              autoComplete="new-password"
              required
            />
          </label>
          <SubmitButton pendingText="Updating password...">
            Update password
          </SubmitButton>
        </form>

        <footer className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-sm">
          <form action={logout}>
            <button
              type="submit"
              className="text-slate-300 hover:text-white hover:underline"
            >
              Cancel &amp; return to login
            </button>
          </form>
          <Link className="text-red-200 hover:underline" href="/">
            Portfolio
          </Link>
        </footer>
      </main>
    </div>
  );
}
