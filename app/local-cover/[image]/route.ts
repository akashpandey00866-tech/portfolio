import { readFile } from "node:fs/promises";
import { localEnabled } from "@/lib/local-account";
import { localProjects } from "@/lib/local-projects";
import { z } from "zod";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ image: string }> },
) {
  const { image } = await params;
  if (
    (await localEnabled()) &&
    z.uuid().safeParse(image).success &&
    (await localProjects()).some(
      (p) =>
        p.cover === "/local-cover/" + image ||
        p.media?.includes("/local-cover/" + image),
    )
  ) {
    const bytes = await readFile(".nexora-local/" + image + ".webp").catch(
      () => null,
    );
    if (bytes)
      return new Response(new Uint8Array(bytes), {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "private, no-store",
        },
      });
  }
  return new Response(null, { status: 404 });
}
