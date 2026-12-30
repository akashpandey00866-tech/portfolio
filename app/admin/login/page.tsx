import { Signal } from "../signal";
import Link from "next/link";
import { localEnabled, signedIn } from "@/lib/local-account";
import { redirect } from "next/navigation";
import { login } from "../actions";
import { configured } from "@/lib/supabase/server";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const local = await localEnabled();
  if (local && (await signedIn())) redirect("/admin/local");
  const { notice } = await searchParams;
  return (
    <div className="login-stage">
      <div className="login-orbit">
        <Signal />
        <span>Explore with me</span>
      </div>
      <main className="console signin-panel relative z-10 mx-auto my-auto w-full max-w-md rounded-2xl border border-emerald-200/20 bg-black/75 p-6">
        <p className="eyebrow">Portfolio Studio</p>
        <h1>Welcome back</h1>
        {local && (
          <p className="text-emerald-200">
            Sign in to edit your local portfolio.
          </p>
        )}
        {!configured && !local && (
          <p role="status">
            Start the local editor with npm run local and open
            http://127.0.0.1:3310/admin/login, or connect Supabase.
          </p>
        )}
        {notice && (
          <p role="alert">
            {notice === "recovery"
              ? "Check your email for recovery instructions."
              : "Sign in unavailable. Verify your details or try later."}
          </p>
        )}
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
          <button disabled={!configured && !local}>Sign in</button>
          {!local && (
            <button name="intent" value="recover" disabled={!configured}>
              Request password reset
            </button>
          )}
        </form>
        <Link className="mt-5 block text-emerald-200" href="/">
          Back to portfolio
        </Link>
      </main>
    </div>
  );
}
