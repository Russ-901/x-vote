import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { requireRole, requireSuperAdmin } from "./authorization";

// List all active categories sorted by display order
export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("categories")
      .withIndex("by_active", (q) => q.eq("isActive", true))
      .order("asc")
      .collect()
      .then((categories) =>
        categories.sort((a, b) => a.displayOrder - b.displayOrder)
      );
  },
});

// List all categories (including inactive) - Admin only
export const listAll = query({
  args: {},
  handler: async (ctx) => {
    await requireRole(ctx, "super_admin");

    return await ctx.db
      .query("categories")
      .collect()
      .then((categories) =>
        categories.sort((a, b) => a.displayOrder - b.displayOrder)
      );
  },
});

export const getById = query({
  args: { id: v.id("categories") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Create a new category (super admin only)
export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    displayOrder: v.number(),
  },
  handler: async (ctx, args) => {
    await requireSuperAdmin(ctx);

    return await ctx.db.insert("categories", {
      name: args.name,
      description: args.description,
      isActive: true,
      displayOrder: args.displayOrder,
      createdAt: Date.now(),
    });
  },
});

// Update a category (super admin only)
export const updateCategory = mutation({
  args: {
    categoryId: v.id("categories"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    displayOrder: v.optional(v.number()),
    isActive: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireSuperAdmin(ctx);

    const category = await ctx.db.get(args.categoryId);
    if (!category) {
      throw new Error("Category not found");
    }

    const { categoryId, ...updates } = args;

    // Remove undefined values
    const cleanUpdates = Object.fromEntries(
      Object.entries(updates).filter(([value]) => value !== undefined)
    );

    await ctx.db.patch(categoryId, cleanUpdates);

    return { success: true };
  },
});

// Delete a category (super admin only)
export const deleteCategory = mutation({
  args: { categoryId: v.id("categories") },
  handler: async (ctx, args) => {
    await requireSuperAdmin(ctx);

    // Check if category has nominees
    const nominee = await ctx.db
      .query("nominees")
      .withIndex("by_category", (q) => q.eq("categoryId", args.categoryId))
      .first();

    if (nominee) {
      throw new Error(
        "Cannot delete category with nominees. Delete nominees first."
      );
    }

    await ctx.db.delete(args.categoryId);
    return { success: true };
  },
});

// Toggle category active status (moderator and above)
export const toggleActive = mutation({
  args: {
    categoryId: v.id("categories"),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    await requireRole(ctx, "moderator");

    const category = await ctx.db.get(args.categoryId);
    if (!category) {
      throw new Error("Category not found");
    }

    await ctx.db.patch(args.categoryId, { isActive: args.isActive });
    return { success: true };
  },
});

// Reorder categories (super admin only)
export const reorderCategories = mutation({
  args: {
    categoryIds: v.array(v.id("categories")),
  },
  handler: async (ctx, args) => {
    await requireSuperAdmin(ctx);

    // Update display order for each category
    await Promise.all(
      args.categoryIds.map((categoryId, index) =>
        ctx.db.patch(categoryId, {
          displayOrder: index + 1,
        })
      )
    );

    return { success: true };
  },
});
