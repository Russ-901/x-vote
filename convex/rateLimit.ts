// convex/rateLimit.ts
import { action } from "./_generated/server";
import { v } from "convex/values";

/**
 * Generates or returns a voter ID based on browser fingerprint
 * This is used for anonymous voting with rate limiting
 */
export const getOrCreateVoterId = action({
  args: {
    fingerprint: v.string(),
  },
  handler: async (ctx, args) => {
    // For anonymous voting, we just return the fingerprint as the voter ID
    // The rate limiting is handled in the votes.ts mutation
    return { voterId: args.fingerprint };
  },
});
