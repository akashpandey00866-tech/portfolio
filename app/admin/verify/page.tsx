import { redirect } from "next/navigation";
import { configured, limited, session } from "@/lib/supabase/server";
import { logout } from "../actions/auth";

async function pending() {
  if (!configured) redirect("/admin/login");
  const db = await session();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/admin/login");
  const factor = user.factors?.find(
    (f) => f.factor_type === "totp" && f.status === "verified",
  );
  if (!factor) redirect("/admin");
  return { db, user, factor };
}
async function verify(form: FormData) {
  "use server";
  const { db, user, factor } = await pending();
  const reset = form.get("reset") === "1";
  const retry = "/admin/verify?" + (reset ? "reset=1&" : "") + "error=";
  if (!(await limited("mfa", 5, 900, user.id))) redirect(retry + "limited");
  const code = String(form.get("code")).trim();
  if (
    !/^[0-9]{6}$/.test(code) ||
    (await db.auth.mfa.challengeAndVerify({ factorId: factor.id, code })).error
  )
    redirect(retry + "invalid");
  redirect(reset ? "/admin/reset-password" : "/admin");
}
export default async function Verify({
  searchParams,
}: {
  searchParams: Promise<{ reset?: string; error?: string }>;
}) {
  await pending();
  const q = await searchParams;
  return (
    <div className="login-stage">
      <main className="console signin-panel mx-auto my-auto max-w-md p-6">
        <h1>Verify your sign-in</h1>
        <form className="fields" action={verify}>
          {q.reset === "1" && <input type="hidden" name="reset" value="1" />}
          <label>
            Six-digit authenticator code
            <input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              required
            />
          </label>
          {q.error && (
            <p role="alert">
              {q.error === "limited"
                ? "Try again in 15 minutes."
                : "Check the code and try again."}
            </p>
          )}
          <button>Verify</button>
        </form>
        <form action={logout}>
          <button>Sign out</button>
        </form>
      </main>
    </div>
  );
}
