import { Signal } from "../signal";
import Link from "next/link";
import { localEnabled, signedIn } from "@/lib/local-account";
import { redirect } from "next/navigation";
import { login, requestOtp, resetWithOtp } from "../actions";
import { configured } from "@/lib/supabase/server";

const notices: Record<string, string> = {
  recovery: "Check your email for recovery instructions.",
  "otp-sent":
    "If that account exists, a reset OTP code and link have been sent to your email.",
  "otp-invalid":
    "Invalid or expired OTP code, or passwords do not match (min 5 chars).",
  "reset-done": "Password updated successfully. You can now login.",
  limited: "Too many attempts. Please wait and try again later.",
  failed: "Login unavailable. Verify your details or try later.",
};

export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; mode?: string; email?: string }>;
}) {
  const local = await localEnabled();
  if (local && (await signedIn())) redirect("/admin/local");
  const { notice, mode, email } = await searchParams;
  const otpMode = mode === "otp" || notice === "otp-sent" || notice === "otp-invalid";
  const noticeText = notice ? notices[notice] ?? notices.failed : undefined;
  return (
    <div className="login-stage">
      <div className="login-orbit">
        <Signal />
        <span>Explore with me</span>
      </div>
      <main className="console signin-panel relative z-10 mx-auto my-auto w-full max-w-md rounded-2xl border border-emerald-200/20 bg-black/75 p-6">
        <p className="eyebrow">Portfolio Studio</p>
        <h1>{otpMode ? "Reset password" : "Login"}</h1>
        {local && (
          <p className="text-emerald-200">
            Login to edit your local portfolio.
          </p>
        )}
        {!configured && !local && (
          <p role="status">
            Start the local editor with npm run local and open
            http://127.0.0.1:3310/admin/login, or connect Supabase.
          </p>
        )}
        {noticeText && (
          <p role={notice === "reset-done" || notice === "otp-sent" ? "status" : "alert"}>
            {noticeText}
          </p>
        )}
        {!otpMode ? (
          <>
            <form action={login} className="fields">
              <label>
                Email
                <input name="email" type="email" autoComplete="username" required />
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
              <button disabled={!configured && !local}>Login</button>
            </form>
            {!local && (
              <Link
                className="mt-4 block text-sm text-emerald-200 underline-offset-4 hover:underline"
                href="/admin/login?mode=otp"
              >
                Forgot password? Reset with link or OTP
              </Link>
            )}
          </>
        ) : (
          <div className="space-y-5">
            <form action={requestOtp} className="fields">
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
              <button disabled={!configured}>Send reset link &amp; OTP</button>
            </form>
            <form action={resetWithOtp} className="fields border-t border-white/10 pt-4">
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
                OTP code (6-8 digits)
                <input
                  name="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6,8}"
                  maxLength={8}
                  autoComplete="one-time-code"
                  required
                />
              </label>
              <label>
                New password (min 5 chars)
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
                Confirm new password
                <input
                  name="confirm_password"
                  type="password"
                  minLength={5}
                  maxLength={128}
                  autoComplete="new-password"
                  required
                />
              </label>
              <button disabled={!configured}>Verify OTP &amp; update password</button>
            </form>
            <Link
              className="block text-sm text-emerald-200 underline-offset-4 hover:underline"
              href="/admin/login"
            >
              Back to login
            </Link>
          </div>
        )}
        <Link className="mt-5 block text-emerald-200" href="/">
          Back to portfolio
        </Link>
      </main>
    </div>
  );
}
