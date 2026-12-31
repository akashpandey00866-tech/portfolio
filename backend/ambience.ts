import { InputError } from "../src/lib/input-error.ts";
import { stat, rename, writeFile, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";

export const file = ".nexora-local/ambience.bin";
export async function soundtrack() {
  const info = await stat(file).catch(() => null);
  return info ? "/ambience?v=" + info.mtimeMs : "";
}
// Skip the optional ID3 tag and require a Layer III frame header.
function mp3Header(bytes: Buffer) {
  let offset = 0;
  if (bytes.subarray(0, 3).equals(Buffer.from("ID3"))) {
    const size = bytes.subarray(6, 10);
    if (size.some(b => b >= 128)) return false;
    offset = 10 + size.reduce((total, b) => total * 128 + b, 0);
    if (bytes[3] === 4 && (bytes[5] & 16)) offset += 10;
  }
  if (offset + 4 > bytes.length) return false;
  const header = bytes.readUInt32BE(offset);
  const version = (header >>> 19) & 3;
  const bitrate = (header >>> 12) & 15;
  return header >>> 21 === 2047 && version !== 1 &&
    ((header >>> 17) & 3) === 1 && bitrate > 0 && bitrate < 15 &&
    ((header >>> 10) & 3) !== 3;
}

export async function validatedTrack(upload: FormDataEntryValue | null) {
  if (!(upload instanceof File) || upload.size > 5 * 1024 * 1024 || upload.size < 44)
    throw new InputError("Audio size");
  const bytes = Buffer.from(await upload.arrayBuffer());
  const wav = /\.wav$/i.test(upload.name) &&
    ["audio/wav", "audio/x-wav", "audio/wave", "audio/vnd.wave"].includes(upload.type) &&
    bytes.subarray(0, 4).equals(Buffer.from("RIFF")) &&
    bytes.subarray(8, 12).equals(Buffer.from("WAVE")) &&
    bytes.readUInt32LE(4) + 8 === bytes.length &&
    bytes.includes("fmt ", 12) && bytes.includes("data", 12);
  const mp3 = /\.mp3$/i.test(upload.name) &&
    ["audio/mpeg", "audio/mp3"].includes(upload.type) && mp3Header(bytes);
  if (!wav && !mp3) throw new InputError("Audio format");
  return bytes;
}

export async function changeTrack(form: FormData) {
  if (form.get("remove") === "yes") {
    await unlink(file);
    return;
  }
  const bytes = await validatedTrack(form.get("track"));
  const temp = file + randomUUID() + ".tmp";
  await writeFile(temp, bytes, { flag: "wx" });
  await rename(temp, file);
}
