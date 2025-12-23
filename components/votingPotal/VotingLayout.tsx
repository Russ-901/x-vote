"use client";

import { useVoting } from "@/hooks/useVoting";
import { useVoterId } from "@/hooks/useVoter";
import { ProgressHeader } from "@/components/votingPotal/ProgressHeader";
import { CategorySection } from "@/components/votingPotal/CategotySection";
import { ThankYouDialog } from "@/components/votingPotal/ThankYouDialog";
import { VotingSkeleton } from "@/components/votingPotal/VotingSkeleton";
import { Trophy } from "lucide-react";
import { Category } from "@/types/voting";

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

  if (votingLoading) {
    return <VotingSkeleton />;
  }

  if (!categories.length) {
    return <EmptyState />;
  }

  const totalVoted = Object.keys(votes).length;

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
      </main>

      <ThankYouDialog
        open={allVoted && totalVoted > 0}
        onOpenChange={() => {}}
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
