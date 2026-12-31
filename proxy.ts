import { frontendAddress } from "@/config/local";
import { serverConfig } from "@/config/server";
import { publicConfig } from "@/config/public";
import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { projects } from "@/data/portfolio";
import { configured, visitor } from "@/lib/supabase/server";
export async function proxy(req: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const scripts =
    "script-src 'self' 'nonce-" +
    nonce +
    "'" +
    (process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "");
  const policy = [
    "default-src 'self'",
    scripts,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self' https://*.supabase.co",
    "frame-src https:",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
  // Next reads the request policy to nonce its own hydration scripts.
  req.headers.set("x-nonce", nonce);
  req.headers.set("Content-Security-Policy", policy);
  const response = await route(req);
  response.headers.set("Content-Security-Policy", policy);
  return response;
}
async function route(req: NextRequest) {
  if (req.nextUrl.pathname.startsWith("/admin")) {
    let res = NextResponse.next({ request: req });
    if (configured) {
      const client = createServerClient(
        publicConfig.supabaseUrl!,
        publicConfig.anonKey!,
        {
          cookies: {
            getAll: () => req.cookies.getAll(),
            setAll(values) {
              for (const c of values) req.cookies.set(c.name, c.value);
              res = NextResponse.next({ request: req });
              for (const c of values)
                res.cookies.set(c.name, c.value, c.options);
            },
          },
        },
      );
      await client.auth.getUser();
    }
    res.headers.set("Cache-Control", "private, no-store");
    res.headers.set("Referrer-Policy", "no-referrer");
    return res;
  }
  if (!req.nextUrl.pathname.startsWith("/projects/"))
    return NextResponse.next({ request: req });
  const slug = req.nextUrl.pathname.split("/")[2];
  if (!slug) return NextResponse.next({ request: req });
  let found = false;
  if (/^[a-z0-9-]{1,100}$/.test(slug)) {
    if (configured) {
      const { data, error } = await visitor()
        .from("projects")
        .select("id")
        .eq("slug", slug)
        .maybeSingle();
      if (error)
        return new NextResponse("Catalog unavailable", { status: 503 });
      found = !!data;
    } else
      found =
        publicConfig.sampleMode &&
        (projects.some((p) => p.slug === slug) ||
          (serverConfig.loopback &&
            req.headers.get("host") === frontendAddress &&
            /^work-[a-f0-9-]{36}$/.test(slug)));
    // The project page checks the local catalog and returns notFound for unknown IDs.
  }
  return found
    ? NextResponse.next({ request: req })
    : NextResponse.rewrite(new URL("/_not-found", req.url), {
        status: 404,
        request: req,
      });
}
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|fonts/|images/|planets/).*)",
  ],
};
