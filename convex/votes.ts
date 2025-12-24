import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Cast a vote (with automatic duplicate handling)
export const castVote = mutation({
  args: {
    categoryId: v.id("categories"),
    nomineeId: v.id("nominees"),
    voterId: v.string(),
  },
  
  

  handler: async (ctx, args) => {

    const now = Date.now();
    const windowMs = 24 * 60 * 60 * 1000; // 24 hours

    // ✅ Use database instead of storage for rate limiting
    const rateLimit = await ctx.db
      .query("rateLimits")
      .withIndex("by_fingerprint", (q) => q.eq("fingerprint", args.voterId))
      .first();

    if (!rateLimit || now >= rateLimit.resetAt) {
      // New window - create or update
      if (rateLimit) {
        await ctx.db.patch(rateLimit._id, {
          count: 1,
          resetAt: now + windowMs,
        });
      } else {
        await ctx.db.insert("rateLimits", {
          fingerprint: args.voterId,
          count: 1,
          resetAt: now + windowMs,
        });
      }
    } else if (rateLimit.count >= 10) {
      throw new Error("Rate limit exceeded. You can vote 10 times per day.");
    } else {
      // Increment existing counter
      await ctx.db.patch(rateLimit._id, {
        count: rateLimit.count + 1,
      });
    }
    
    // Check if user already voted in this category
    const existingVote = await ctx.db
      .query("votes")
      .withIndex("by_voter_and_category", (q) =>
        q.eq("voterId", args.voterId).eq("categoryId", args.categoryId)
      )
      .first();

    if (existingVote) {
      // If voting for same nominee, do nothing
      if (existingVote.nomineeId === args.nomineeId) {
        return { success: true, message: "Already voted for this nominee" };
      }

      // Remove vote from old nominee
      const oldNominee = await ctx.db.get(existingVote.nomineeId);
      if (oldNominee) {
        await ctx.db.patch(existingVote.nomineeId, {
          voteCount: Math.max(0, oldNominee.voteCount - 1),
        });
      }

      // Delete old vote
      await ctx.db.delete(existingVote._id);
    }

    // Create new vote
    const voteId = await ctx.db.insert("votes", {
      nomineeId: args.nomineeId,
      categoryId: args.categoryId,
      voterId: args.voterId,
      //voterTwitterHandle: args.voterTwitterHandle,
      createdAt: Date.now(),
    });

    // Increment nominee's vote count
    const nominee = await ctx.db.get(args.nomineeId);
    if (nominee) {
      await ctx.db.patch(args.nomineeId, {
        voteCount: nominee.voteCount + 1,
      });
    }

    return { success: true, message: "Vote cast successfully", voteId };
  },
});

// Get all votes by a specific voter
export const getVoterVotes = query({
  args: { voterId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("votes")
      .withIndex("by_voter", (q) => q.eq("voterId", args.voterId))
      .collect();
  },
});

// Check if voter has voted in a category (returns nomineeId or null)
export const hasVotedInCategory = query({
  args: { voterId: v.string(), categoryId: v.id("categories") },
  handler: async (ctx, args) => {
    const vote = await ctx.db
      .query("votes")
      .withIndex("by_voter_and_category", (q) =>
        q.eq("voterId", args.voterId).eq("categoryId", args.categoryId)
      )
      .first();
    return vote ? vote.nomineeId : null;
  },
});

// Get total votes per category
export const getTotalVotesPerCategory = query({
  args: {},
  handler: async (ctx) => {
    const categories = await ctx.db.query("categories").collect();
    const result: Record<string, number> = {};

    for (const category of categories) {
      const votes = await ctx.db
        .query("votes")
        .filter((q) => q.eq(q.field("categoryId"), category._id))
        .collect();
      result[category._id] = votes.length;
    }

    return result;
  },
});

export const getLeaderboard = query({
  args: {
    categoryId: v.id("categories"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Returns sorted nominees with position info
    const nominees = await ctx.db
      .query("nominees")
      .filter((q) => q.eq(q.field("categoryId"), args.categoryId))
      .collect();

    const sorted = nominees.sort(
      (a, b) => (b.voteCount || 0) - (a.voteCount || 0)
    );
    const limit = args.limit || 10;

    return sorted.slice(0, limit).map((nominee, index) => ({
      nominee,
      votes: nominee.voteCount,
      position: index,
      isLeader: index === 0,
    }));
  },
});
