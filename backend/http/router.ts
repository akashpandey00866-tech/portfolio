import type { IncomingMessage } from "node:http";
import { localApi, apiAddress } from "../../src/config/local.ts";
import { signedIn } from "../account.ts";
import { endpoints } from "./handlers.ts";
import { serveMedia } from "./media.ts";
import {
  failure,
  json,
  missing,
  problem,
  RequestTooLarge,
} from "./responses.ts";
async function form(req: IncomingMessage) {
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > localApi.maxBodyBytes) throw new RequestTooLarge();
    chunks.push(chunk);
  }
  return new Response(new Uint8Array(Buffer.concat(chunks)), {
    headers: { "content-type": req.headers["content-type"] ?? "" },
  }).formData();
}

export async function route(req: IncomingMessage) {
  const path = req.url ?? "";
  if (req.headers.host !== apiAddress || req.headers.origin) return missing();
  if (req.method === "GET" && path === "/health")
    return json({ status: "ok", service: "nexora" });
  // Only Next's server-side adapter makes data requests. No browser CORS access.
  if (req.headers["x-nexora"] !== "frontend") return missing();
  const token = req.headers.authorization?.replace(/^Bearer /, "");

  try {
    const endpoint = endpoints.get(req.method + " " + path);
    if (!endpoint)
      return req.method === "GET" ? await serveMedia(path) : missing();
    if (endpoint.access === "admin" && !(await signedIn(token)))
      return problem(401, "Sign in required");
    let body = new FormData();
    if (req.method === "POST" && path !== "/logout") {
      if (Number(req.headers["content-length"]) > localApi.maxBodyBytes)
        throw new RequestTooLarge();
      try {
        body = await form(req);
      } catch (error) {
        if (error instanceof RequestTooLarge) throw error;
        return problem(400, "Invalid form data");
      }
    }
    return await endpoint.run(body, token);
  } catch (error) {
    return failure(error);
  }
}
