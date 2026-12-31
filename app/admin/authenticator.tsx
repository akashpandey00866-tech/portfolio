"use client";
import { useActionState } from "react";
import { enroll } from "./actions/mfa";
export function Authenticator({ enabled }: { enabled: boolean }) {
  const [state, action, busy] = useActionState(enroll, { message: "" });
  return (
    <section className="mt-8">
      <h2>Two-step verification</h2>
      {enabled ? (
        <p>Enabled. Use your authenticator app when signing in.</p>
      ) : (
        <form className="fields" action={action}>
          <p>
            Use an authenticator app for extra sign-in protection. Keep access
            to your app. Losing it may require help from your Supabase project
            administrator.
          </p>
          {state.message && <p role="status">{state.message}</p>}
          {state.secret && <code className="break-all">{state.secret}</code>}
          {state.factorId && (
            <>
              <input type="hidden" name="factor" value={state.factorId} />
              <label>
                Six-digit code
                <input
                  name="code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  required
                />
              </label>
            </>
          )}
          <button disabled={busy}>
            {busy
              ? "Please wait..."
              : state.factorId
                ? "Verify and enable"
                : "Set up authenticator"}
          </button>
        </form>
      )}
    </section>
  );
}
