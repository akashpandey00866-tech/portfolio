import { readFile, writeFile, readdir } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { inquiry } from "../src/lib/validation.ts";

async function files() {
  return (await readdir(".nexora-local"))
    .filter((f) => /^message-[0-9]+-[a-f0-9-]+\.json$/.test(f))
    .sort()
    .reverse();
}
export async function receiveLocal(data: typeof inquiry._output) {
  const messages = await files();
  if (
    data.website ||
    messages.filter((f) => Number(f.split("-")[1]) > Date.now() - 3600000)
      .length >= 10
  )
    return false;
  await writeFile(
    ".nexora-local/message-" + Date.now() + "-" + randomUUID() + ".json",
    JSON.stringify(data),
    { flag: "wx" },
  );
  return true;
}
export async function inbox() {
  return Promise.all(
    (await files()).map(async (file) => ({
      file,
      ...inquiry.parse(
        JSON.parse(await readFile(".nexora-local/" + file, "utf8")),
      ),
    })),
  );
}
