import Link from "next/link";
import { redirect } from "next/navigation";
import { api } from "@/lib/api";
import { signedIn, endLocal } from "@/lib/local-account";
import { PasswordForm } from "../../password-form";

async function change(form: FormData) {
  "use server";
  if (!(await signedIn())) redirect("/admin/login");
  if (!(await api<boolean>("/password", form))) redirect("/admin/local/account?error=1");
  await endLocal();
  redirect("/admin/login?notice=reset-done");
}

export default async function Account({searchParams}: {searchParams: Promise<{error?: string}>}) {
  if (!(await signedIn())) redirect("/admin/login");
  return <main className="console mx-auto max-w-lg p-6">
    <Link href="/admin/local">Back to dashboard</Link>
    <h1>Change password</h1>
    {(await searchParams).error && <p role="alert">Check your current password and enter a different new password twice. After repeated attempts, wait one minute.</p>}
    <PasswordForm email="Local administrator" password={change} />
  </main>;
}
