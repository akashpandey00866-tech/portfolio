import { readFile, writeFile, unlink } from "node:fs/promises";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const sessionFile = ".nexora-local/session.json";
const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
async function user() {
  return JSON.parse(await readFile(".nexora-local/user.json", "utf8")) as {
    hash: string;
    salt: string;
    email: string;
  };
}
export async function signedIn(token?: string) {
  if (!token) return false;
  try {
    const record = JSON.parse(await readFile(sessionFile, "utf8"));
    return (
      record.until > Date.now() &&
      record.digest === digest(token + (await user()).hash)
    );
  } catch {
    return false;
  }
}
let attempts: number[] = [];
export async function signInLocal(form: FormData) {
  attempts = attempts.filter((t) => Date.now() - t < 60000);
  if (attempts.length >= 8) return false;
  attempts.push(Date.now());
  const account = await user();
  const password = String(form.get("password") ?? "");
  if (!password || password.length > 128) return false;
  const hash = (await promisify(scrypt)(password, account.salt, 64)) as Buffer;
  if (
    !timingSafeEqual(hash, Buffer.from(account.hash, "hex")) ||
    String(form.get("email")).trim().toLowerCase() !== account.email
  )
    return false;
  attempts = [];
  const token = randomBytes(32).toString("hex");
  await writeFile(
    sessionFile,
    JSON.stringify({
      until: Date.now() + 3600000,
      digest: digest(token + account.hash),
    }),
    { mode: 0o600 },
  );
  return token;
}
export async function endLocal() {
  await unlink(sessionFile).catch(() => {});
}
