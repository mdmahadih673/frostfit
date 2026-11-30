import { NextResponse, type NextRequest } from "next/server";

const backendUrl = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";

export function proxy(request: NextRequest) {
  const destination = new URL("/api/privacy-policy", backendUrl);
  destination.search = request.nextUrl.search;
  return NextResponse.rewrite(destination);
}

export const config = {
  matcher: "/api/privacy-policy",
};
