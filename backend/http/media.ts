import { readFile } from "node:fs/promises";
import { z } from "zod";
import { localProjects } from "../projects.ts";
import { localContent } from "../content.ts";
import { soundtrack, file } from "../ambience.ts";
import { missing } from "./responses.ts";
async function isPublishedImage(id: string, src: string) {
  const projects = (await localProjects()).filter((p) => !p.hidden);
  if (projects.some((p) => p.cover === src || p.media?.includes(src)))
    return true;
  return (await localContent(projects)).home[0]?.identity?.portrait === id;
}
export async function serveMedia(path: string) {
  if (path === "/audio") {
    if (!(await soundtrack())) return missing();
    const bytes = await readFile(file);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "X-Content-Type-Options": "nosniff",
        "Content-Type":
          bytes.toString("ascii", 0, 4) === "RIFF" ? "audio/wav" : "audio/mpeg",
      },
    });
  }
  if (path.startsWith("/resume/")) {
    const id = path.slice(8);
    if (!z.uuid().safeParse(id).success) return missing();
    const { resumes } = await localContent(await localProjects());
    if (
      !resumes.some(
        (row) => row.state === "published" && row.path === id + ".pdf",
      )
    )
      return missing();
    const pdf = await readFile(".nexora-local/" + id + ".pdf");
    return new Response(new Uint8Array(pdf), {
      headers: {
        "X-Content-Type-Options": "nosniff",
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="resume.pdf"',
      },
    });
  }
  if (path.startsWith("/cover/")) {
    const id = path.slice(7);
    const src = "/local-cover/" + id;
    if (z.uuid().safeParse(id).success && (await isPublishedImage(id, src))) {
      const bytes = await readFile(".nexora-local/" + id + ".webp");
      return new Response(new Uint8Array(bytes), {
        headers: {
          "Content-Type": "image/webp",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }
  }
  return missing();
}
