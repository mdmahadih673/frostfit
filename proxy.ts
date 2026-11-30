import { NextResponse, type NextRequest } from "next/server";

const productionBackendUrl = "https://frostfit-backend.vercel.app";
const configuredBackendUrl = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL;
const configuredUrlIsLocal = Boolean(configuredBackendUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(configuredBackendUrl));
const backendUrl = configuredBackendUrl && !(process.env.NODE_ENV === "production" && configuredUrlIsLocal)
  ? configuredBackendUrl
  : productionBackendUrl;

export function proxy(request: NextRequest) {
  const destination = new URL("/api/privacy-policy", backendUrl);
  destination.search = request.nextUrl.search;
  return NextResponse.rewrite(destination);
}

export const config = {
  matcher: "/api/privacy-policy",
};
