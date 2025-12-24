import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Get approved nominees for a specific category
export const getNomineesByCategory = query({
  args: { categoryId: v.id("categories") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("nominees")
      .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId))
      .filter((q) => q.eq(q.field("isApproved"), true))
      .collect();
  },
});

// Get leaderboard for a category (top nominees by votes)
export const getLeaderboard = query({
  args: { 
    categoryId: v.id("categories"),
    limit: v.optional(v.number()) 
  },
  handler: async (ctx, args) => {
    const nominees = await ctx.db
      .query("nominees")
      .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId))
      .filter((q) => q.eq(q.field("isApproved"), true))
      .collect();

    const sorted = nominees
      .sort((a, b) => b.voteCount - a.voteCount)
      .slice(0, args.limit || 5);

    return sorted.map((nominee, index) => ({
      nominee,
      votes: nominee.voteCount,
      isLeader: index === 0,
    }));
  },
});

// Submit a new nominee (public)
export const nominate = mutation({
  args: {
    twitterHandle: v.string(),
    twitterDisplayName: v.string(),
    profileImageUrl: v.optional(v.string()),
    categoryId: v.id("categories"),
    nominatedBy: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check for existing nominee in this category
    const existing = await ctx.db
      .query("nominees")
      .withIndex("by_twitter_and_category", (q) =>
        q.eq("twitterHandle", args.twitterHandle).eq("categoryId", args.categoryId)
      )
      .first();

    if (existing) {
      throw new Error("This user is already nominated in this category");
    }

    return await ctx.db.insert("nominees", {
      twitterHandle: args.twitterHandle,
      twitterDisplayName: args.twitterDisplayName,
      profileImageUrl: args.profileImageUrl,
      categoryId: args.categoryId,
      nominatedBy: args.nominatedBy,
      voteCount: 0,
      isApproved: false, // Admin must approve
      createdAt: Date.now(),
    });
  },
});

// Get pending nominees (not approved)
export const getPending = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("nominees")
      .withIndex("by_approved", (q) => q.eq("isApproved", false))
      .collect();
  },
});

// Approve a nominee (admin only)
export const approve = mutation({
  args: { nomineeId: v.id("nominees") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.nomineeId, { isApproved: true });
    return { success: true };
  },
});

export const deleteNominee = mutation({
  args: { nomineeId: v.id("nominees") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.nomineeId);
    return { success: true };
  },
});

export const listAll = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("nominees")
      .withIndex("by_approved") // Make sure this index exists
      .collect();
  },
});

export const getByIds = query({
  args: {
    nomineeIds: v.array(v.id("nominees")),
  },
  handler: async (ctx, args) => {
    const nominees = await Promise.all(
      args.nomineeIds.map(async (id) => {
        return await ctx.db.get(id);
      })
    );

    // Filter out any null results (in case an ID doesn't exist)
    return nominees.filter((nominee) => nominee !== null);
  },
});