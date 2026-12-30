import { request } from "@/lib/api";
import { localEnabled } from "@/lib/local-enabled";
import { z } from "zod";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ image: string }> },
) {
  if (!(await localEnabled())) return new Response(null, { status: 404 });
  const { image } = await params;
  if (!z.uuid().safeParse(image).success)
    return new Response(null, { status: 404 });
  return request("/cover/" + image);
}
