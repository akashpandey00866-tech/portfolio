import { createServer, type IncomingMessage } from "node:http";
import { readFile } from "node:fs/promises";
import { z } from "zod";
import { changeLocalPassword, signInLocal, signedIn, endLocal } from "./account.ts";
import { localProjects, updateLocal } from "./projects.ts";
import { localContent, saveContent } from "./content.ts";
import { keys } from "../src/lib/local-sections.ts";
import { receiveLocal, inbox } from "./inbox.ts";
import { inquiry } from "../src/lib/validation.ts";
import { soundtrack, changeTrack, file } from "./ambience.ts";
import { readMoons, saveMoons } from "./moons.ts";

async function isPublishedImage(id: string, src: string) {
  const projects = await localProjects();
  if (projects.some((p) => p.cover === src || p.media?.includes(src)))
    return true;
  return (await localContent(projects)).home[0]?.identity?.portrait === id;
}
const address = "127.0.0.1:3311";
const json = (data: unknown) => Response.json(data);
const missing = () => new Response(null, { status: 404 });

async function form(req: IncomingMessage) {
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > 6 * 1024 * 1024) throw Error("Request too large");
    chunks.push(chunk);
  }
  return new Response(new Uint8Array(Buffer.concat(chunks)), {
    headers: { "content-type": req.headers["content-type"] ?? "" },
  }).formData();
}

async function route(req: IncomingMessage) {
  const path = req.url ?? "";
  if (req.headers.host !== address || req.headers.origin) return missing();
  if (req.method === "GET" && path === "/health")
    return json({ status: "ok", service: "nexora" });
  // Only Next's server-side adapter makes data requests. No browser CORS access.
  if (req.headers["x-nexora"] !== "frontend") return missing();
  const token = req.headers.authorization?.replace(/^Bearer /, "");
  if (req.method === "GET") {
    switch (path) {
      case "/session":
        return json(await signedIn(token));
      case "/projects":
        return json(await localProjects());
      case "/content": {
        const admin = await signedIn(token);
        const projects = await localProjects();
        const content = await localContent(
          admin ? projects : projects.filter((p) => !p.hidden),
        );
        if (!admin)
          for (const k of keys)
            content[k] = content[k].filter((row) => row.state === "published");
        return json(content);
      }
      case "/moons":
        return json(await readMoons());
      case "/track":
        return json(await soundtrack());
      case "/audio": {
        if (!(await soundtrack())) return missing();
        const bytes = await readFile(file);
        return new Response(new Uint8Array(bytes), {
          headers: {
            "X-Content-Type-Options": "nosniff",
            "Content-Type":
              bytes.toString("ascii", 0, 4) === "RIFF"
                ? "audio/wav"
                : "audio/mpeg",
          },
        });
      }
      case "/inbox":
        return (await signedIn(token))
          ? json(await inbox())
          : new Response(null, { status: 401 });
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
          headers: { "Content-Type": "image/webp", "X-Content-Type-Options": "nosniff" },
        });
      }
    }
    return missing();
  }
  if (req.method !== "POST") return missing();
  if (path === "/login") return json(await signInLocal(await form(req)));
  if (path === "/inquiry")
    return json(
      await receiveLocal(inquiry.parse(Object.fromEntries(await form(req)))),
    );
  if (!(await signedIn(token))) return new Response(null, { status: 401 });
  if (path === "/password") return json(await changeLocalPassword(token, await form(req)));
  if (path === "/logout") {
    await endLocal();
    return json(true);
  }
  const body = await form(req);
  switch (path) {
    case "/projects":
      return json(await updateLocal(body));
    case "/content": {
      const key = keys.find((k) => k === body.get("section"));
      if (!key) return missing();
      return json(
        await saveContent(
          key,
          String(body.get("id")),
          body,
          await localProjects(),
        ),
      );
    }
    case "/moons":
      return json(await saveMoons(body));
    case "/track":
      await changeTrack(body);
      return json(true);
    default:
      return missing();
  }
}
createServer(async (req, res) => {
  try {
    const result = await route(req);
    const headers: Record<string, string> = {
      "cache-control": "private, no-store",
      "content-type":
        result.headers.get("content-type") ?? "application/octet-stream",
      "x-content-type-options": "nosniff",
    };
    const disposition = result.headers.get("content-disposition");
    if (disposition) headers["content-disposition"] = disposition;
    res.writeHead(result.status, headers);
    res.end(Buffer.from(await result.arrayBuffer()));
  } catch {
    res.writeHead(400);
    res.end("Request failed");
  }
}).listen(3311, "127.0.0.1", () =>
  console.log("Nexora API ready at http://" + address + "/health"),
);
