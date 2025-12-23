// convex/schema.ts

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Voting categories (Best Dressed, Most Drama, etc.)
  categories: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    emoji: v.optional(v.string()),
    isActive: v.boolean(),
    displayOrder: v.number(),
    createdAt: v.number(),
  })
    .index("by_active", ["isActive"])
    .index("by_order", ["displayOrder"]),

  // Nominated Twitter/X users
  nominees: defineTable({
    twitterHandle: v.string(), // @username
    twitterDisplayName: v.string(),
    profileImageUrl: v.optional(v.string()),
    categoryId: v.id("categories"),
    nominatedBy: v.optional(v.string()), // Could be Twitter handle or IP
    voteCount: v.number(), // Denormalized for performance
    isApproved: v.boolean(), // Moderate before showing
    createdAt: v.number(),
  })
    .index("by_category", ["categoryId"])
    .index("by_category_and_votes", ["categoryId", "voteCount"])
    .index("by_twitter_and_category", ["twitterHandle", "categoryId"])
    .index("by_approved", ["isApproved"]),

  // Individual votes (one per voter per category)
  votes: defineTable({
    nomineeId: v.id("nominees"),
    categoryId: v.id("categories"),
    voterId: v.string(), // Could be IP address, session ID, or user ID
    voterTwitterHandle: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_nominee", ["nomineeId"])
    .index("by_voter", ["voterId"])
    .index("by_voter_and_category", ["voterId", "categoryId"])
    .index("by_voter_and_nominee", ["voterId", "nomineeId"]),

  // Voting rounds/seasons (e.g., "2024 December Edition")
  votingRounds: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    startDate: v.number(),
    endDate: v.number(),
    isActive: v.boolean(),
    allowNominations: v.boolean(),
    allowVoting: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_active", ["isActive"])
    .index("by_dates", ["startDate", "endDate"]),

  // Link nominees to voting rounds (many-to-many)
  roundNominees: defineTable({
    roundId: v.id("votingRounds"),
    nomineeId: v.id("nominees"),
    categoryId: v.id("categories"),
  })
    .index("by_round", ["roundId"])
    .index("by_round_and_category", ["roundId", "categoryId"])
    .index("by_nominee", ["nomineeId"]),

  // App settings (feature flags, config)
  settings: defineTable({
    key: v.string(), // e.g., "voting_enabled"
    value: v.any(), // Can store any JSON value
    updatedAt: v.number(),
  }).index("by_key", ["key"]),

  // Voter tracking for rate limiting
  voters: defineTable({
    fingerprint: v.string(), // Browser fingerprint/IP hash
    createdAt: v.number(),
    lastVoteAt: v.optional(v.number()),
    totalVotes: v.number(), // Lifetime vote count
  }).index("by_fingerprint", ["fingerprint"]),

  // Admin audit log
  adminActions: defineTable({
    userId: v.string(),
    action: v.string(), // "create_category", "approve_nominee", etc.
    targetId: v.union(v.id("categories"), v.id("nominees")),
    metadata: v.optional(v.any()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_created", ["createdAt"]),
});
