import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default async function middleware(req: NextRequest) {
  const clerkKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || "";
  const clerkConfigured = clerkKey.startsWith("pk_");

  if (!clerkConfigured) {
    // SECURITY: In production, block all protected routes if auth isn't configured
    if (process.env.NODE_ENV === "production") {
      const isPublicPath =
        req.nextUrl.pathname === "/" ||
        req.nextUrl.pathname.startsWith("/sign-") ||
        req.nextUrl.pathname.startsWith("/api/webhooks");

      if (!isPublicPath) {
        return NextResponse.json(
          { error: "Authentication not configured" },
          { status: 503 }
        );
      }
    }
    // Dev mode — allow all requests
    return NextResponse.next();
  }

  // Production — use Clerk middleware
  const { clerkMiddleware, createRouteMatcher } = await import(
    "@clerk/nextjs/server"
  );

  const isPublicRoute = createRouteMatcher([
    "/",
    "/sign-in(.*)",
    "/sign-up(.*)",
    "/api/webhooks(.*)",
    "/api/google/callback",
  ]);

  return clerkMiddleware(async (auth, request) => {
    if (!isPublicRoute(request)) {
      await auth.protect();
    }
  })(req, {} as never);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
