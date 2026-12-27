import { NextResponse, type NextRequest } from "next/server";

import { projects } from "@/data/portfolio";

const projectSlugs = new Set(projects.map((project) => project.slug));

/**
 * With Cache Components, the case-study page streams a prerendered shell before
 * `notFound()` runs for an unknown slug, so the HTTP status stays 200 (Next adds
 * a `noindex` tag). This Proxy checks the slug before rendering and rewrites
 * unknown `/projects/<slug>` URLs to the app's not-found route with a real 404.
 */
export function proxy(request: NextRequest) {
  const match = /^\/projects\/([^/]+)\/?$/.exec(request.nextUrl.pathname);

  if (!match) {
    return NextResponse.next();
  }

  let slug = match[1];
  try {
    slug = decodeURIComponent(slug);
  } catch {
    // Malformed escape sequence — leave it as-is so it resolves to the 404.
  }

  if (projectSlugs.has(slug)) {
    return NextResponse.next();
  }

  return NextResponse.rewrite(new URL("/_not-found", request.url), {
    status: 404,
  });
}

export const config = {
  matcher: "/projects/:path*",
};
