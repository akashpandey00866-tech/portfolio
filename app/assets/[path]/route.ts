import {request} from "@/lib/api";
import {localEnabled} from "@/lib/local-enabled";
import { visitor, configured } from "@/lib/supabase/server";
const MIME: Record<string, string> = {
  pdf: "application/pdf",
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
};
export async function GET(
  _: Request,
  { params }: { params: Promise<{ path: string }> },
) {
  const { path } = await params;
  const match = path.match(/^[a-f0-9-]{36}\.(pdf|webp|png|jpg)$/);
  if(match?.[1]==="pdf" && await localEnabled()) return request("/resume/"+path.slice(0,-4));
  if (configured && match) {
    const ext = match[1];
    const { data } = await visitor().storage.from("portfolio").download(path);
    if (data)
      return new Response(data, {
        headers: {
          "Content-Type": MIME[ext],
          "Cache-Control": "private,no-store",
          "X-Content-Type-Options": "nosniff",
          "Content-Disposition": ext === "pdf" ? "attachment" : "inline",
        },
      });
  }
  return new Response(null, { status: 404 });
}
