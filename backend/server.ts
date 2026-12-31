import { createServer } from "node:http";
import { localApi, apiAddress } from "../src/config/local.ts";
import { route } from "./http/router.ts";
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
    if (res.headersSent) return res.destroy();
    res.writeHead(500, { "Cache-Control": "no-store" });
    res.end("Request failed");
  }
}).listen(localApi.port, localApi.host, () =>
  console.log("Nexora API ready at http://" + apiAddress + "/health"),
);
