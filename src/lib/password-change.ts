import { z } from "zod";

export function passwordChange(form: FormData) {
  const values = z.object({
    current_password: z.string().min(1).max(128),
    password: z.string().min(12).max(128),
    confirm_password: z.string().max(128),
  }).safeParse(Object.fromEntries(form));
  if (!values.success) return null;
  const { current_password, password, confirm_password } = values.data;
  if (password !== confirm_password || password === current_password) return null;
  return { current_password, password };
}

type PasswordClient = Pick<import("@supabase/supabase-js").SupabaseClient["auth"],
  "signInWithPassword" | "updateUser" | "signOut">;

// Use an isolated client so reauthentication cannot overwrite browser cookies.
export async function verifiedChange(
  auth: PasswordClient,
  user: { id: string; email?: string },
  change: NonNullable<ReturnType<typeof passwordChange>>,
  active: Pick<PasswordClient,"updateUser"> = auth,
) {
  if (!user.email) return false;
  const { data, error } = await auth.signInWithPassword({
    email: user.email,
    password: change.current_password,
  });
  if (error || !data.session) return false;
  try {
    if (data.user?.id !== user.id) return false;
    return !(await active.updateUser(change)).error;
  } finally {
    await auth.signOut({scope: "local"});
  }
}
