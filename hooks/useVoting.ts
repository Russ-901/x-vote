import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { VotingService } from "../lib/voting-service";
import { toast } from "sonner";

export function useVoting(voterId: string | null) {
  // Queries
  const categories = useQuery(api.categories.list);
  const voterVotesRaw = useQuery(
    api.votes.getVoterVotes,
    voterId ? { voterId } : "skip"
  );

  // Mutations
  const castVoteMutation = useMutation(api.votes.castVote);

  // Derive server votes from query using useMemo (prevents recreating object)
  const serverVotes = useMemo(() => {
    if (!voterVotesRaw || voterVotesRaw.length === 0) {
      return {};
    }
    return voterVotesRaw.reduce((acc, vote) => {
      acc[vote.categoryId] = vote.nomineeId;
      return acc;
    }, {} as Record<string, Id<"nominees">>);
  }, [voterVotesRaw]);

  // Local optimistic votes (for UI responsiveness)
  const [optimisticVotes, setOptimisticVotes] = useState<
    Record<string, Id<"nominees">>
  >({});

  // Merge server votes with optimistic votes (optimistic takes precedence)
  const votes = useMemo(
    () => ({
      ...serverVotes,
      ...optimisticVotes,
    }),
    [serverVotes, optimisticVotes]
  );

  // Track if we've shown the completion toast
  const hasShownCompletionToast = useRef(false);

  // Open category state - controlled by user or auto-set to first category
  const [openCategory, setOpenCategory] = useState<string>("");

  // Set initial category when categories load (only once)
  useEffect(() => {
    if (categories && categories.length > 0 && !openCategory) {
      // Use setTimeout to avoid setState during render
      const timer = setTimeout(() => {
        setOpenCategory(categories[0]._id);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [categories, openCategory]);

  // Progress calculation
  const progress = useMemo(() => {
    const categoriesCount = categories?.length ?? 0;
    return VotingService.calculateProgress(
      categoriesCount,
      Object.keys(votes).length
    );
  }, [categories, votes]);

  // All voted check
  const allVoted = useMemo(() => {
    const categoriesCount = categories?.length ?? 0;
    return categoriesCount > 0 && Object.keys(votes).length === categoriesCount;
  }, [categories, votes]);

  // Show completion toast when all categories are voted (only once)
  useEffect(() => {
    if (
      allVoted &&
      !hasShownCompletionToast.current &&
      Object.keys(votes).length > 0
    ) {
      hasShownCompletionToast.current = true;
      toast.success("All done! 🎊", {
        description: "You've voted in all categories. Check back for results!",
        duration: 5000,
      });
    }
  }, [allVoted, votes]);

  // Cast vote with optimistic UI and error handling
  const handleVote = useCallback(
    async (categoryId: Id<"categories">, nomineeId: Id<"nominees">) => {
      if (!voterId) {
        toast.error("Unable to vote", {
          description: "Voter identification failed. Please refresh the page.",
          duration: 4000,
        });
        throw new Error("Voter ID not found");
      }

      // Optimistic update
      setOptimisticVotes((prev) => ({ ...prev, [categoryId]: nomineeId }));

      try {
        await VotingService.castVote(castVoteMutation, {
          categoryId,
          nomineeId,
          voterId,
        });

        // Clear optimistic vote after success (server vote takes over)
        setOptimisticVotes((prev) => {
          const newVotes = { ...prev };
          delete newVotes[categoryId];
          return newVotes;
        });

        // Auto-advance to next category
        if (categories) {
          const nextCategory = VotingService.findNextUnvotedCategory(
            categories,
            categoryId,
            votes
          );

          if (nextCategory) {
            setTimeout(() => setOpenCategory(nextCategory._id), 500);
          }
        }
      } catch (error) {
        // Revert optimistic update on error
        setOptimisticVotes((prev) => {
          const newVotes = { ...prev };
          delete newVotes[categoryId];
          return newVotes;
        });

        // Error toast is handled by VotingService
        throw error;
      }
    },
    [voterId, castVoteMutation, categories, votes]
  );

  return {
    categories: categories ?? [],
    votes,
    openCategory,
    setOpenCategory,
    handleVote,
    progress,
    allVoted,
    isLoading: !categories,
  };
}
