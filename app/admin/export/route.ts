import { admin } from "@/lib/supabase/server";
import { csvCell } from "@/lib/validation";
export async function GET() {
  const { db } = await admin();
  const { data, error } = await db
    .from("client_inquiries")
    .select("created_at,name,email,message,status")
    .order("created_at");
  if (error) return new Response(null, { status: 503 });
  return new Response(
    [
      "Date,Name,Email,Message,Status",
      ...data.map((r) =>
        [r.created_at, r.name, r.email, r.message, r.status]
          .map(csvCell)
          .join(","),
      ),
    ].join("\r\n"),
    {
      headers: {
        "Content-Type": "text/csv;charset=utf-8",
        "Cache-Control": "private,no-store",
        "Content-Disposition": "attachment; filename=inquiries.csv",
      },
    },
  );
}
