import {NextResponse, type NextRequest} from "next/server";
import {isLegacyMarkerHost, legacyDestination} from "@/app/globals/lib/legacyMigration";
import createMiddleware from "next-intl/middleware";
import { defaultLocale, locales } from "../i18n";

const handleLocale = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: "always",
  alternateLinks: false,
});

export default function proxy(request: NextRequest) {
  if (process.env.MARKER_LEGACY_REDIRECTS === "true" && isLegacyMarkerHost(request.headers.get("host"))) {
    if (request.method === "GET" || request.method === "HEAD") {
      const destination = legacyDestination(request.nextUrl.pathname, request.nextUrl.search);
      if (destination) return NextResponse.redirect(destination, 308);
    }
    return NextResponse.next();
  }

  return handleLocale(request);
}

export const config = {
  matcher: ["/((?!api|trpc|_next|_vercel|.*\\..*).*)"],
};