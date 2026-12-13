import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const role = request.cookies.get("cc_role")?.value;

  if (pathname === "/sign-in" && role) {
    if (role === "student") {
      return NextResponse.redirect(new URL("/dashboard/student", request.url));
    }

    if (role === "faculty") {
      return NextResponse.redirect(new URL("/dashboard/faculty", request.url));
    }
  }

  if (pathname.startsWith("/dashboard")) {
    if (!role) {
      return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    if (pathname === "/dashboard") {
      return NextResponse.redirect(new URL(`/dashboard/${role}`, request.url));
    }

    if (pathname.startsWith("/dashboard/student") && role !== "student") {
      return NextResponse.redirect(new URL("/dashboard/faculty", request.url));
    }

    if (pathname.startsWith("/dashboard/faculty") && role !== "faculty") {
      return NextResponse.redirect(new URL("/dashboard/student", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/sign-in", "/dashboard/:path*"],
};
