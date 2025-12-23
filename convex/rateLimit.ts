import { action, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";

// Rate Limiter (simpler, in-memory)
class RateLimiter {
  private static storage = new Map<
    string,
    { count: number; resetAt: number }
  >();

  check(fingerprint: string): boolean {
    const now = Date.now();
    const key = `rate:${fingerprint}`;
    const entry = RateLimiter.storage.get(key);

    if (!entry || now >= entry.resetAt) {
      RateLimiter.storage.set(key, { count: 1, resetAt: now + 60 * 60 * 1000 });
      return true;
    }

    if (entry.count >= 10) return false;

    RateLimiter.storage.set(key, { ...entry, count: entry.count + 1 });
    return true;
  }
}

const rateLimiter = new RateLimiter();

// Internal mutation: Create voter (no circular deps)
export const findOrCreateVoter = internalMutation({
  args: { fingerprint: v.string() },
  handler: async (ctx, args): Promise<Id<"voters">> => {
    const existing = await ctx.db
      .query("voters")
      .withIndex("by_fingerprint", (q) => q.eq("fingerprint", args.fingerprint))
      .first();

    if (existing) return existing._id;

    return await ctx.db.insert("voters", {
      fingerprint: args.fingerprint,
      createdAt: Date.now(),
      totalVotes: 0,
    });
  },
});

// Action: Get or create voter
export const getOrCreateVoterId = action({
  args: { fingerprint: v.string() },
  handler: async (ctx, args): Promise<{ voterId: Id<"voters"> }> => {
    if (!rateLimiter.check(args.fingerprint)) {
      throw new Error("Rate limit exceeded. Please try again later.");
    }

    const voterId = await ctx.runMutation(
      internal.rateLimit.findOrCreateVoter,
      args
    );
    return { voterId };
  },
});
