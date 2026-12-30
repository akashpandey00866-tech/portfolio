import { request } from "@/lib/api";
import { localEnabled } from "@/lib/local-enabled";

export async function GET() {
  if (!(await localEnabled())) return new Response(null, { status: 404 });

  return request("/audio");
}
