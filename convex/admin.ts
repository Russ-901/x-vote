/* eslint-disable @typescript-eslint/no-explicit-any */
import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireRole } from "./authorization";

// ============= QUERIES =============

// Get admin dashboard stats
export const getDashboardStats = query({
  args: {},
  handler: async (ctx) => {
    const { role } = await requireRole(ctx, "moderator");

    const totalCategories = (await ctx.db.query("categories").collect()).length;
    const totalNominees = (await ctx.db.query("nominees").collect()).length;
    const totalVotes = (await ctx.db.query("votes").collect()).length;
    const pendingApprovals = (await ctx.db
      .query("nominees")
      .withIndex("by_approved", (q) => q.eq("isApproved", false))
      .collect()).length;

    return {
      totalCategories,
      totalNominees,
      totalVotes,
      pendingApprovals,
      role,
    };
  },
});

// Get detailed vote analytics (super admin only)
export const getAnalytics = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, "super_admin");

    // Get votes per category
    const categories = await ctx.db.query("categories").collect();
    const categoryVotes = await Promise.all(
      categories.map(async (cat) => {
        const votes = (await ctx.db
          .query("votes")
          .filter((q) => q.eq(q.field("categoryId"), cat._id))
          .collect()).length;
        return { category: cat.name, votes };
      })
    );

    return { categoryVotes };
  },
});

// ============= MUTATIONS =============

// Create category (super admin only)
export const createCategory = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    emoji: v.optional(v.string()),
    displayOrder: v.number(),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, "super_admin");

    const categoryId = await ctx.db.insert("categories", {
      name: args.name,
      description: args.description,
      emoji: args.emoji,
      isActive: true,
      displayOrder: args.displayOrder,
      createdAt: Date.now(),
    });

    // Log admin action
    await ctx.db.insert("adminActions", {
      userId: userId!,
      action: "create_category",
      targetId: categoryId,
      createdAt: Date.now(),
    });

    return categoryId;
  },
});

// Approve nominee (moderator and above)
export const approveNominee = mutation({
  args: { nomineeId: v.id("nominees") },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, "moderator");

    const nominee = await ctx.db.get(args.nomineeId);
    if (!nominee) {
      throw new Error("Nominee not found");
    }

    await ctx.db.patch(args.nomineeId, { isApproved: true });

    // Log admin action
    await ctx.db.insert("adminActions", {
      userId: userId!,
      action: "approve_nominee",
      targetId: args.nomineeId,
      createdAt: Date.now(),
    });

    return { success: true };
  },
});

// Delete nominee (super admin only)
export const deleteNominee = mutation({
  args: { nomineeId: v.id("nominees") },
  handler: async (ctx, args) => {
    const { userId } = await requireRole(ctx, "super_admin");

    await ctx.db.delete(args.nomineeId);

    // Log admin action
    await ctx.db.insert("adminActions", {
      userId: userId!,
      action: "delete_nominee",
      targetId: args.nomineeId,
      createdAt: Date.now(),
    });

    return { success: true };
  },
});

// Bulk operations (super admin)
export const bulkApproveNominees = mutation({
  args: { nomineeIds: v.array(v.id("nominees")) },
  handler: async (ctx, args) => {
    await requireRole(ctx, "super_admin");

    for (const nomineeId of args.nomineeIds) {
      await ctx.db.patch(nomineeId, { isApproved: true });
    }

    return { approved: args.nomineeIds.length };
  },
});

export const testAuth = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();

    if (!identity) {
      return {
        authenticated: false,
        message: "No identity found",
      };
    }

    const tokenAttributes = identity.tokenAttributes as any;

    return {
      authenticated: true,
      subject: identity.subject,
      issuer: identity.issuer,
      tokenAttributes: tokenAttributes,
      metadata: tokenAttributes?.metadata,
      role: tokenAttributes?.metadata?.role,
      allKeys: Object.keys(tokenAttributes || {}),
    };
  },
});
