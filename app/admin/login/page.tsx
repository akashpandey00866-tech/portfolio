import { CosmicBackdrop } from "@/components/layout/cosmic-backdrop";
import { login } from "../actions";
import { configured } from "@/lib/supabase/server";
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  const { notice } = await searchParams;
  return (
    <>
      <CosmicBackdrop />
      <main className="console relative z-10 mx-auto my-auto w-full max-w-md rounded-2xl border border-emerald-200/20 bg-black/75 p-6">
      <p className="eyebrow">Nexora · Private</p>
      <h1>Administrator sign in</h1>
      {!configured && (
        <p role="status">Supabase is not configured. Sign in is disabled.</p>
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
            autoComplete="current-password"
          />
        </label>
        <button disabled={!configured}>Sign in</button>
        <button name="intent" value="recover" disabled={!configured}>
          Request password reset
        </button>
      </form>
    </main>
    </>
  );
}
