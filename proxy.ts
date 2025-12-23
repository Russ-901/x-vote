/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  clerkMiddleware,
  createRouteMatcher,
} from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { UserRole } from "./convex/authorization";

// Define route matchers
const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/public(.*)",
  "/debug-auth", // Add debug route as public for testing
]);

const isAdminRoute = createRouteMatcher(["/admin(.*)", "/api/admin(.*)"]);

const isSuperAdminRoute = createRouteMatcher([
  "/admin/categories(.*)",
  "/admin/analytics(.*)",
  "/api/admin/categories(.*)",
  "/api/admin/analytics(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  // Allow all public routes without authentication
  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  // For admin routes, enforce authentication and role-based access
  if (isAdminRoute(req)) {
    const { userId, sessionClaims } = await auth();

    // Redirect to sign-in if not authenticated
    if (!userId) {
      const signInUrl = new URL("/sign-in", req.url);
      signInUrl.searchParams.set("redirect_url", req.url);
      return NextResponse.redirect(signInUrl);
    }

    // Get role from JWT metadata (now properly configured)
    const metadata = sessionClaims?.metadata as any;
    const role = metadata?.role as UserRole | undefined;

    // Log for debugging (remove in production)
    console.log("🔍 Auth Debug:", { userId, role, metadata });

    // Check super admin routes
    if (isSuperAdminRoute(req) && role !== "super_admin") {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }

    // Check general admin routes (super_admin or moderator)
    if (role !== "super_admin" && role !== "moderator") {
      return NextResponse.redirect(new URL("/unauthorized", req.url));
    }
  }

  // For all other routes, just continue
  return NextResponse.next();
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
