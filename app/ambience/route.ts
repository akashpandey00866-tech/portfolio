import { file, soundtrack } from "@/lib/ambience";
import { readFile } from "node:fs/promises";
export async function GET() {
  if (!(await soundtrack())) return new Response(null, { status: 404 });
  const data = await readFile(file);
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type":
        data.toString("ascii", 0, 4) === "RIFF" ? "audio/wav" : "audio/mpeg",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
