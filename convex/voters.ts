import { query } from "./_generated/server";
import { v } from "convex/values";

// Query: Get voter by ID (for checking)
export const getById = query({
  args: { id: v.id("voters") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});
