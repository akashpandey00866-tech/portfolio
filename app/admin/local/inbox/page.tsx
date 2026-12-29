import Link from "next/link";
import { redirect } from "next/navigation";
import { signedIn } from "@/lib/local-account";
import { inbox } from "@/lib/local-inbox";
export default async function Inbox() {
  if (!(await signedIn())) redirect("/admin/login");
  const rows = await inbox();
  return (
    <main className="console mx-auto min-h-screen max-w-4xl p-6">
      <Link href="/admin/local">Back to dashboard</Link>
      <h1 className="my-5">Inbox</h1>
      {!rows.length && (
        <p>Messages sent through the local contact form will appear here.</p>
      )}
      {rows.map(({ name, email, message, file }) => (
        <article key={file}>
          <h2>{name}</h2>
          <a href={"mailto:" + email}>{email}</a>
          <p>
            {new Date(Number(file.split("-")[1])).toLocaleString("en-IN", {
              timeZone: "Asia/Kolkata",
            })}{" "}
            IST
          </p>
          <p className="mt-3 whitespace-pre-wrap">{message}</p>
        </article>
      ))}
    </main>
  );
}
