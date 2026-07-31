import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

const ROLE_HOME: Record<string, string> = {
  ADMIN_RS: "/dashboard",
  SUPERADMIN: "/approval",
  USER: "/watchlist",
};

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const isAuthRoute = pathname.startsWith("/login") || pathname.startsWith("/daftar");
  const isProtectedUserRoute = pathname.startsWith("/watchlist");
  const isProtectedAdminRoute = pathname.startsWith("/dashboard");
  const isProtectedSuperadminRoute = pathname.startsWith("/approval");
  

  if (!session?.user && (isProtectedUserRoute || isProtectedAdminRoute || isProtectedSuperadminRoute)) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (session?.user && isAuthRoute) {
    const home = ROLE_HOME[session.user.role] ?? "/";
    return NextResponse.redirect(new URL(home, req.url));
  }

  if (session?.user) {
    const role = session.user.role;
    const correctHome = ROLE_HOME[role] ?? "/";

    if (isProtectedAdminRoute && role !== "ADMIN_RS") {
      return NextResponse.redirect(new URL(correctHome, req.url));
    }
    if (isProtectedSuperadminRoute && role !== "SUPERADMIN") {
      return NextResponse.redirect(new URL(correctHome, req.url));
    }
    if (isProtectedUserRoute && role !== "USER") {
      return NextResponse.redirect(new URL(correctHome, req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/watchlist/:path*", "/dashboard/:path*", "/approval/:path*", "/login", "/daftar", "/daftar-rs"],
};
