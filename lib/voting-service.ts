import type { Id } from "@/convex/_generated/dataModel";
import { optimisticMutation } from "@/lib/convex/optimistic";
import { Category } from "@/types/voting";
import { toast } from "sonner";

interface CastVoteParams {
  categoryId: Id<"categories">;
  nomineeId: Id<"nominees">;
  voterId: string;
}

interface VoteResult {
  success: boolean;
  message: string;
}

export class VotingService {
  static async castVote(
    mutation: (params: CastVoteParams) => Promise<VoteResult>,
    { categoryId, nomineeId, voterId }: CastVoteParams
  ): Promise<VoteResult> {
    try {
      return await optimisticMutation<VoteResult>(
        mutation,
        {
          categoryId,
          nomineeId,
          voterId,
        },
        {
          onSuccess: () => {
            toast.success("Vote cast successfully!");
          },
          onError: (error) => {
            console.error("Vote failed:", error);
            toast.error("Failed to cast vote. Please try again.");
            throw error;
          },
        }
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      throw new Error(`Failed to cast vote: ${message}`);
    }
  }

  static findNextUnvotedCategory(
    categories: Category[],
    currentCategoryId: Id<"categories">,
    votes: Record<string, Id<"nominees">>
  ): Category | undefined {
    const currentIndex = categories.findIndex((c) => c._id === currentCategoryId);
    return categories.find(
      (c, index) => index > currentIndex && !votes[c._id] && c._id !== currentCategoryId
    );
  }

  static calculateProgress(
    totalCategories: number,
    votedCategories: number
  ): { percentage: number; voted: number; total: number } {
    return {
      percentage: totalCategories > 0 ? (votedCategories / totalCategories) * 100 : 0,
      voted: votedCategories,
      total: totalCategories,
    };
  }
}