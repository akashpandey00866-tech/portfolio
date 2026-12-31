export function PasswordForm({email, password}: {email: string; password: (form: FormData) => Promise<void>}) {
  return (
        <form className="fields" action={password}>
          <p>{email}</p>
          <label>
            Current password
            <input name="current_password" type="password" autoComplete="current-password" maxLength={128} required />
          </label>
          <label>
            New password (12 to 128 characters)
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
          </label>
          <label>
            Confirm new password
            <input
              name="confirm_password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              maxLength={128}
              required
            />
          </label>
          <button>Change password and sign out</button>
        </form>
  );
}
