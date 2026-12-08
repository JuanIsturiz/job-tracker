import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

const GUEST_PAGES = ["/", "/sign-in", "/sign-up"];

function isGuestPage(pathname: string) {
  return GUEST_PAGES.includes(pathname);
}

function isPublic(pathname: string) {
  return (
    isGuestPage(pathname) ||
    pathname === "/auth" ||
    pathname.startsWith("/auth/")
  );
}

// A new redirect response starts empty. Copy the refreshed session cookies
// (and the no-cache headers) so a token refresh isn't lost on redirect.
function redirectTo(path: string, request: NextRequest, from: NextResponse) {
  const redirect = NextResponse.redirect(new URL(path, request.url));
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = from.headers.get(header);
    if (value) redirect.headers.set(header, value);
  }
  return redirect;
}

export async function proxy(request: NextRequest) {
  const { response, isLoggedIn } = await updateSession(request);
  const { pathname } = request.nextUrl;

  if (!isLoggedIn && !isPublic(pathname))
    return redirectTo("/sign-in", request, response);
  if (isLoggedIn && isGuestPage(pathname))
    return redirectTo("/dashboard", request, response);

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
