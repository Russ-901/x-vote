import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Get active voting round
export const getActive = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("votingRounds")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .first();
  },
});

// Create a new voting round (admin)
export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    startDate: v.number(),
    endDate: v.number(),
    allowNominations: v.boolean(),
    allowVoting: v.boolean(),
  },
  handler: async (ctx, args) => {
    // Deactivate other rounds
    const activeRounds = await ctx.db
      .query("votingRounds")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .collect();

    for (const round of activeRounds) {
      await ctx.db.patch(round._id, { isActive: false });
    }

    return await ctx.db.insert("votingRounds", {
      name: args.name,
      description: args.description,
      startDate: args.startDate,
      endDate: args.endDate,
      isActive: true,
      allowNominations: args.allowNominations,
      allowVoting: args.allowVoting,
      createdAt: Date.now(),
    });
  },
});