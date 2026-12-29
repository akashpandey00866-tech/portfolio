import "server-only";
import { stat, rename, writeFile, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { localEnabled, signedIn } from "./local-account";
export const file = ".nexora-local/ambience.bin";
export async function soundtrack() {
  if (!(await localEnabled())) return "";
  const info = await stat(file).catch(() => null);
  return info ? "/ambience?v=" + info.mtimeMs : "";
}
export async function changeTrack(form: FormData) {
  if (!(await signedIn())) throw Error();
  if (form.get("remove") === "yes") {
    await unlink(file);
    return;
  }
  const upload = form.get("track");
  if (
    !(upload instanceof File) ||
    upload.size > 5 * 1024 * 1024 ||
    upload.size < 44
  )
    throw Error();
  const bytes = Buffer.from(await upload.arrayBuffer());
  const wav =
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WAVE";
  const mp3 =
    bytes.toString("ascii", 0, 3) === "ID3" ||
    (bytes[0] === 255 && (bytes[1] & 224) === 224);
  if (!wav && !mp3) throw Error();
  const temp = file + randomUUID() + ".tmp";
  await writeFile(temp, bytes, { flag: "wx" });
  await rename(temp, file);
}
