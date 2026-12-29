import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { soundtrack, changeTrack } from "@/lib/ambience";
import { signedIn } from "@/lib/local-account";
async function save(form: FormData) {
  "use server";
  if (!(await signedIn())) redirect("/admin/login");
  try {
    await changeTrack(form);
  } catch {
    redirect("/admin/local/sound?error=1");
  }
  revalidatePath("/");
  redirect("/admin/local/sound?saved=1");
}
export default async function Sound({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  if (!(await signedIn())) redirect("/admin/login");
  const src = await soundtrack(),
    query = await searchParams;
  return (
    <main className="console mx-auto max-w-2xl px-5 py-12">
      <Link href="/admin/local">Back to dashboard</Link>
      <h1 className="my-6">Landing page sound</h1>
      <p>
        Choose a recording you have permission to share. Visitors can play it on
        repeat and adjust the speed and volume.
      </p>
      {query.error && <p role="alert">Choose an MP3 or WAV file up to 5 MB.</p>}
      {query.saved && <p role="status">Sound settings saved.</p>}
      {src ? (
        <audio controls className="my-6 w-full" src={src} />
      ) : (
        <p className="my-5">
          No background track yet. Only interface sounds are active.
        </p>
      )}
      <form action={save} className="fields rounded-lg border p-5">
        <label>
          MP3 or WAV up to 5 MB
          <input type="file" name="track" accept=".mp3,.wav" required />
        </label>
        <button>{src ? "Replace track" : "Upload track"}</button>
      </form>
      {src && (
        <form action={save} className="mt-5">
          <button name="remove" value="yes">
            Remove track
          </button>
        </form>
      )}
    </main>
  );
}
