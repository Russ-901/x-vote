"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useVoting } from "@/hooks/useVoting";
import { useVoterId } from "@/hooks/useVoter";
import { ProgressHeader } from "@/components/votingPotal/ProgressHeader";
import { CategorySection } from "@/components/votingPotal/CategotySection";
import { ConfirmVotesDialog } from "@/components/votingPotal/ConfirmVotesDialog";
import { ThankYouDialog } from "@/components/votingPotal/ThankYouDialog";
import { VotingSkeleton } from "@/components/votingPotal/VotingSkeleton";
import { Trophy } from "lucide-react";
import { Category } from "@/types/voting";
import { Button } from "@/components/ui/button";
import { CheckCircle } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

export function VotingLayout() {
  const { voterId } = useVoterId();
  const {
    categories,
    votes,
    openCategory,
    setOpenCategory,
    handleVote,
    progress,
    allVoted,
    isLoading: votingLoading,
  } = useVoting(voterId);

  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState(() => {
    // Check if we're in the browser before accessing sessionStorage
    if (typeof window !== "undefined") {
      return !!sessionStorage.getItem("hasSubmittedVotes");
    }
    return false;
  });

  // Get nominee IDs from votes
  const nomineeIds = Object.values(votes) as Id<"nominees">[];

  // Fetch nominee details only when we need them (for confirmation dialog)
  const nominees = useQuery(
    api.nominees.getByIds,
    showConfirmDialog && nomineeIds.length > 0 ? { nomineeIds } : "skip"
  );

  const handleReviewVotes = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmVotes = async () => {
    setIsSubmitting(true);
    try {
      // Votes are already submitted individually via handleVote
      // Just mark as fully submitted and show thank you
      if (typeof window !== "undefined") {
        sessionStorage.setItem("hasSubmittedVotes", "true");
      }
      setHasSubmitted(true);
      setShowConfirmDialog(false);
      setShowThankYou(true);
    } catch (error) {
      console.error("Failed to finalize votes:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseThankYou = () => {
    setShowThankYou(false);
  };

  if (votingLoading) {
    return <VotingSkeleton />;
  }

  if (!categories.length) {
    return <EmptyState />;
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-background to-muted">
      <ProgressHeader
        progress={progress}
        title="Twitta Malawi Awards 2024"
        subtitle="Vote for your favorite Twitter personalities!"
      />

      <main className="container py-8">
        <div className="space-y-4">
          {categories.map((category: Category, index: number) => (
            <CategorySection
              key={category._id}
              category={category}
              index={index}
              openCategory={openCategory}
              onOpenChange={setOpenCategory}
              votes={votes}
              onVote={handleVote}
              voterId={voterId}
            />
          ))}
        </div>

        {/* Submit Button - shown when user has made at least one vote */}
        {Object.keys(votes).length > 0 && !hasSubmitted && (
          <div className="sticky bottom-6 mt-8 flex justify-center">
            <Button
              size="lg"
              onClick={handleReviewVotes}
              className="shadow-lg shadow-primary/20"
            >
              <CheckCircle className="mr-2 h-5 w-5" />
              {allVoted
                ? "Review & Submit All Votes"
                : `Review ${Object.keys(votes).length} Vote${
                    Object.keys(votes).length !== 1 ? "s" : ""
                  }`}
            </Button>
          </div>
        )}
      </main>

      {showConfirmDialog && (
        <ConfirmVotesDialog
          open={showConfirmDialog}
          onOpenChange={setShowConfirmDialog}
          onConfirm={handleConfirmVotes}
          votes={votes}
          categories={categories}
          nominees={nominees || []}
          isSubmitting={isSubmitting}
        />
      )}

      <ThankYouDialog
        open={showThankYou}
        onOpenChange={(open) => {
          if (!open) handleCloseThankYou();
        }}
        votes={votes}
        categories={categories}
      />
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center">
        <Trophy className="mx-auto h-16 w-16 text-muted-foreground" />
        <h2 className="mt-4 text-2xl font-semibold">No Active Categories</h2>
        <p className="mt-2 text-muted-foreground">
          Check back soon for voting categories!
        </p>
      </div>
    </div>
  );
}
