import { NextResponse } from "next/server";

export function middleware(request) {
  if (!request.cookies.get("ll_token") && !request.cookies.get("ll_refresh")) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/consultation/:path*",
    "/history/:path*",
    "/konsultasi/:path*",
    "/schedule/:path*",
    "/setting/:path*",
    "/bursa/:path*",
    "/request/:path*",
    "/payment/:path*",
    "/verification/:path*",
    "/knowledge/:path*",
  ],
};
