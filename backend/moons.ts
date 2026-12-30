import { randomUUID } from "node:crypto";
import { readFile, writeFile, rename } from "node:fs/promises";
import { moons } from "../src/lib/moons.ts";
import { z } from "zod";
const file = ".nexora-local/moons.json";
const schema = z
  .array(
    z.object({
      name: z.string().trim().min(1).max(32),
      fact: z.string().trim().min(1).max(240),
      visible: z.boolean(),
    }),
  )
  .length(moons.length);

export function readMoons() {
  return readFile(file, "utf8").catch(() => null);
}
export async function saveMoons(form: FormData) {
  const result = schema.safeParse(
    moons.map((m, i) =>
      form.get("reset")
        ? m
        : {
            name: form.get("name" + i),
            fact: form.get("fact" + i),
            visible: form.has("visible" + i),
          },
    ),
  );
  if (!result.success) return false;
  const body = JSON.stringify(result.data);
  const temp = file + "." + randomUUID();
  await writeFile(temp, body, { flag: "wx" });
  await rename(temp, file);
  return true;
}
