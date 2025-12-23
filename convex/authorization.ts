/* eslint-disable @typescript-eslint/no-explicit-any */
import { QueryCtx, MutationCtx } from "./_generated/server";

export type UserRole = "super_admin" | "moderator" | "voter";

const ROLE_HIERARCHY: Record<UserRole, number> = {
  super_admin: 3,
  moderator: 2,
  voter: 1, // Default for guests/unauthenticated users
};

/**
 * Retrieves the current user's role.
 * Returns "voter" if the user is unauthenticated.
 */
export async function getUserRole(
  ctx: QueryCtx | MutationCtx
): Promise<UserRole> {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    return "voter";
  }

  // Access role from the JWT token claims
  const attributes = identity.tokenAttributes as any;

  // Debug logging - see what Convex receives
  console.log("🔍 Convex Auth Debug:", {
    subject: identity.subject,
    issuer: identity.issuer,
    tokenAttributes: attributes,
    metadata: attributes?.metadata,
    role: attributes?.metadata?.role,
  });

  const role = attributes?.metadata?.role as UserRole | undefined;
  return role ?? "voter";
}

/**
 * Enforces a minimum role requirement.
 * Use this in your mutations and queries to protect data.
 */
export async function requireRole(
  ctx: QueryCtx | MutationCtx,
  requiredRole: UserRole
) {
  const userRole = await getUserRole(ctx);

  console.log(
    `🔒 Role Check: User has "${userRole}", requires "${requiredRole}"`
  );

  if (ROLE_HIERARCHY[userRole] < ROLE_HIERARCHY[requiredRole]) {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Unauthorized: Authentication required for this action.");
    }
    throw new Error(
      `Forbidden: This action requires the ${requiredRole} role. You have: ${userRole}`
    );
  }

  const identity = await ctx.auth.getUserIdentity();
  return {
    userId: identity?.subject ?? null,
    role: userRole,
    isGuest: !identity,
  };
}

/**
 * Helper to check if a user is at least a moderator
 */
export async function requireModerator(ctx: QueryCtx | MutationCtx) {
  return await requireRole(ctx, "moderator");
}

/**
 * Helper to check if a user is a super admin
 */
export async function requireSuperAdmin(ctx: QueryCtx | MutationCtx) {
  return await requireRole(ctx, "super_admin");
}
