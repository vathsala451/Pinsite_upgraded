import { NextResponse, type NextRequest } from "next/server";
import { isSiteAdditionalLocale } from "@/lib/site/languages";

export function middleware(request: NextRequest) {
  const parts = request.nextUrl.pathname.split("/").filter(Boolean);
  // Match /s/{slug}/{lang} or /s/{slug}/{lang}/{subpage}
  if (parts[0] === "s" && parts.length >= 3 && isSiteAdditionalLocale(parts[2])) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-pinsite-site-locale", parts[2].toLowerCase());
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/s/:path*"],
};
