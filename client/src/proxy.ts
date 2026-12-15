import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LOGIN_PATH = "/dashboard/login";

/** Public list pages whose filtered/searched URLs must not be indexed (their canonical is the bare list). */
const LIST_PATHS = new Set(["/blog", "/projects", "/videos"]);
const FILTER_PARAMS = ["q", "tag", "category", "sort", "platform"];

function dashboard(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasToken = request.cookies.has("token");
  const isLogin = pathname === LOGIN_PATH;

  if (!hasToken && !isLogin) {
    const url = new URL(LOGIN_PATH, request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (hasToken && isLogin) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

// Dashboard: cheap presence check only; the API verifies the JWT on every /admin request.
// Public lists: `X-Robots-Tag: noindex` for filtered URLs (kept out of generateMetadata so metadata stays in <head>).
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (pathname.startsWith("/dashboard")) return dashboard(request);

  const response = NextResponse.next();
  if (LIST_PATHS.has(pathname) && FILTER_PARAMS.some((key) => searchParams.has(key))) {
    response.headers.set("X-Robots-Tag", "noindex, follow");
  }
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/blog", "/projects", "/videos"],
};
