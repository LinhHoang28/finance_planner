// Kiểm tra nhanh cookie phiên đăng nhập cho các trang cần bảo vệ
import { getSessionCookie } from "better-auth/cookies";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);

  if (!sessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// Chỉ áp dụng cho các trang yêu cầu đăng nhập; không chặn /, /login hay /api/*
export const config = {
  matcher: ["/dashboard/:path*", "/transactions/:path*", "/wishlist/:path*"],
};
