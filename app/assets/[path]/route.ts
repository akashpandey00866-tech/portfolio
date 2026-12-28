import { visitor, configured } from "@/lib/supabase/server";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ path: string }> },
) {
  const { path } = await params;
  if (configured && /^[a-f0-9-]{36}\.(pdf|webp|png|jpg)$/.test(path)) {
    const { data } = await visitor().storage.from("portfolio").download(path);
    if (data)
      return new Response(data, {
        headers: {
          "Content-Type": data.type,
          "Cache-Control": "private,no-store",
          "X-Content-Type-Options": "nosniff",
          "Content-Disposition": path.endsWith(".pdf")
            ? "attachment"
            : "inline",
        },
      });
  }
  return new Response(null, { status: 404 });
}
