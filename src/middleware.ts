import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/orders",
  "/production",
  "/inventory",
  "/masters",
  "/employees",
  "/billing",
  "/reports",
];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;

  if (pathname === "/login" && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  const matchedPrefix = PROTECTED_PREFIXES.find((prefix) =>
    pathname.startsWith(prefix)
  );

  if (matchedPrefix) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const user = req.auth?.user as
      | { role?: string; permissions?: string[] }
      | undefined;

    if (user?.role !== "ADMIN") {
      const allowed = user?.permissions ?? ["/dashboard"];
      if (!allowed.includes(matchedPrefix)) {
        return NextResponse.redirect(new URL("/dashboard?denied=1", req.url));
      }
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/login",
    "/dashboard/:path*",
    "/orders/:path*",
    "/production/:path*",
    "/inventory/:path*",
    "/masters/:path*",
    "/employees/:path*",
    "/billing/:path*",
    "/reports/:path*",
  ],
};
