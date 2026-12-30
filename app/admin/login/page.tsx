import { Signal } from "../signal";
import Link from "next/link";
import { localEnabled, signedIn } from "@/lib/local-account";
import { redirect } from "next/navigation";
import { login, requestOtp, requestResetLink, resetWithOtp } from "../actions";
import { configured } from "@/lib/supabase/server";
import { SubmitButton } from "./submit-button";

const notices: Record<string, { text: string; ok?: boolean }> = {
  "link-sent": {
    text: "✓ Request sent! Check your email (and Spam folder) for the password reset link.",
    ok: true,
  },
  "otp-sent": {
    text: "✓ Request sent! Check your email (and Spam folder) for your 8-digit OTP code.",
    ok: true,
  },
  recovery: {
    text: "✓ Check your email for recovery instructions.",
    ok: true,
  },
  "reset-done": {
    text: "✓ Password updated successfully. You can now login with your new password.",
    ok: true,
  },
  "otp-invalid": {
    text: "This account is not authorized as an admin, or the OTP could not be verified.",
  },
  "otp-expired": {
    text: "OTP code is invalid or already used. Send a fresh OTP (do NOT click the reset link in the same email before entering the OTP).",
  },
  "otp-format": {
    text: "Check your email, 6–8 digit OTP code, and password (minimum 5 characters).",
  },
  "password-mismatch": {
    text: "New password and Confirm password do not match.",
  },
  "password-weak": {
    text: "Password was rejected by Supabase Auth (check Supabase minimum password length — default is 6 characters with letters & digits).",
  },
  "send-failed": {
    text: "Could not send email right now. Check Supabase Auth settings or try again shortly.",
  },
  limited: {
    text: "Too many attempts (limit: 10). Please wait and try again later.",
  },
  failed: {
    text: "Login unavailable. Verify your email/password or try again.",
  },
};

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; mode?: string; email?: string }>;
}) {
  const local = await localEnabled();
  if (local && (await signedIn())) redirect("/admin/local");
  const { notice, mode, email } = await searchParams;

  const activeMode: "login" | "otp" | "link" =
    !local &&
    (mode === "otp" ||
      notice === "otp-sent" ||
      notice === "otp-invalid" ||
      notice === "otp-expired" ||
      notice === "otp-format" ||
      notice === "password-mismatch" ||
      notice === "password-weak")
      ? "otp"
      : !local && (mode === "link" || notice === "link-sent")
        ? "link"
        : "login";

  const status = notice ? notices[notice] ?? notices.failed : undefined;

  const tabClass = (selected: boolean) =>
    [
      "flex-1 rounded-lg px-3 py-2 text-center text-sm font-medium transition",
      selected
        ? "bg-emerald-500/20 text-emerald-100 ring-1 ring-emerald-300/40"
        : "text-slate-300 hover:bg-white/5 hover:text-white",
    ].join(" ");

  return (
    <div className="login-stage">
      <div className="login-orbit">
        <Signal />
        <span>Explore with me</span>
      </div>
      <main className="console signin-panel relative z-10 mx-auto my-auto w-full max-w-md rounded-2xl border border-emerald-200/20 bg-black/80 p-6 shadow-2xl">
        <header className="mb-5 space-y-1">
          <p className="eyebrow">Portfolio Studio</p>
          <h1>
            {activeMode === "login"
              ? "Login"
              : activeMode === "otp"
                ? "Reset via OTP"
                : "Reset via Link"}
          </h1>
          <p className="text-sm text-slate-300">
            {activeMode === "login"
              ? local
                ? "Login to edit your local portfolio."
                : "Sign in with your account email and password."
              : activeMode === "otp"
                ? "Receive an 8-digit code in your inbox and set a new password here."
                : "Receive a direct reset link in your email to update your password."}
          </p>
        </header>

        {!configured && !local && (
          <p role="status" className="mb-4 rounded-xl border border-amber-300/30 bg-amber-950/30 p-3 text-sm text-amber-100">
            Start the local editor with npm run local and open
            http://127.0.0.1:3310/admin/login, or connect Supabase.
          </p>
        )}

        {!local && (
          <nav
            aria-label="Account access options"
            className="mb-5 flex gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1"
          >
            <Link href="/admin/login" className={tabClass(activeMode === "login")}>
              Login
            </Link>
            <Link href="/admin/login?mode=otp" className={tabClass(activeMode === "otp")}>
              Reset (OTP)
            </Link>
            <Link href="/admin/login?mode=link" className={tabClass(activeMode === "link")}>
              Reset (Link)
            </Link>
          </nav>
        )}

        {status && (
          <p
            role={status.ok ? "status" : "alert"}
            className={[
              "mb-5 rounded-xl border p-3 text-sm",
              status.ok
                ? "border-emerald-300/40 bg-emerald-950/40 text-emerald-100"
                : "border-rose-300/40 bg-rose-950/40 text-rose-100",
            ].join(" ")}
          >
            {status.text}
          </p>
        )}

        {activeMode === "login" && (
          <form action={login} className="fields space-y-4">
            <label>
              Email
              <input
                name="email"
                type="email"
                defaultValue={email ?? ""}
                autoComplete="username"
                required
              />
            </label>
            <label>
              Password
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
              />
            </label>
            <SubmitButton
              disabled={!configured && !local}
              pendingText="Logging in..."
            >
              Login
            </SubmitButton>
          </form>
        )}

        {activeMode === "link" && (
          <form action={requestResetLink} className="fields space-y-4">
            <label>
              Account Email
              <input
                name="email"
                type="email"
                defaultValue={email ?? ""}
                autoComplete="username"
                placeholder="you@example.com"
                required
              />
            </label>
            <SubmitButton
              disabled={!configured}
              pendingText="Sending reset link..."
            >
              Send reset link
            </SubmitButton>
            <p className="text-xs text-slate-400">
              Limit: up to 10 reset requests per hour. Check Spam/Junk if you don&apos;t see the email.
            </p>
          </form>
        )}

        {activeMode === "otp" && (
          <div className="space-y-5">
            <section className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Step 1 · Send OTP
              </p>
              <form action={requestOtp} className="fields space-y-3">
                <label>
                  Account Email
                  <input
                    name="email"
                    type="email"
                    defaultValue={email ?? ""}
                    autoComplete="username"
                    placeholder="you@example.com"
                    required
                  />
                </label>
                <SubmitButton
                  disabled={!configured}
                  pendingText="Sending OTP..."
                >
                  Send OTP code
                </SubmitButton>
              </form>
            </section>

            <section className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Step 2 · Verify &amp; Update Password
              </p>
              <form action={resetWithOtp} className="fields space-y-3">
                <label>
                  Email
                  <input
                    name="email"
                    type="email"
                    defaultValue={email ?? ""}
                    autoComplete="username"
                    required
                  />
                </label>
                <label>
                  OTP Code (6–8 digits)
                  <input
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]{6,8}"
                    maxLength={8}
                    autoComplete="one-time-code"
                    placeholder="12345678"
                    required
                  />
                </label>
                <label>
                  New Password (min 5 chars)
                  <input
                    name="password"
                    type="password"
                    minLength={5}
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
                    minLength={5}
                    maxLength={128}
                    autoComplete="new-password"
                    required
                  />
                </label>
                <SubmitButton
                  disabled={!configured}
                  pendingText="Verifying OTP..."
                >
                  Verify OTP &amp; update password
                </SubmitButton>
              </form>
            </section>
          </div>
        )}

        <footer className="mt-6 border-t border-white/10 pt-4 text-sm">
          <Link className="text-emerald-200 hover:underline" href="/">
            ← Back to portfolio
          </Link>
        </footer>
      </main>
    </div>
  );
}
