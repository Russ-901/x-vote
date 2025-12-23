/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Loader2 } from "lucide-react";
import { NomineeCard } from "./NomineeCard";
import type { Doc, Id } from "@/convex/_generated/dataModel";

type Nominee = Doc<"nominees">;

interface NomineeGridProps {
  nominees?: Nominee[];
  categoryId: Id<"categories">;
  votedNomineeId?: Id<"nominees">;
  onVote: (categoryId: Id<"categories">, nomineeId: Id<"nominees">) => Promise<void>;
  leaderboard?: any[];
  disabled: boolean;
}

export function NomineeGrid({
  nominees,
  categoryId,
  votedNomineeId,
  onVote,
  leaderboard,
  disabled,
}: NomineeGridProps) {
  if (!nominees) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (nominees.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        No nominees yet for this category
      </div>
    );
  }

  return (
    <div className="grid gap-4 pt-2 sm:grid-cols-2 lg:grid-cols-4">
      {nominees.map((nominee) => (
        <NomineeCard
          key={nominee._id}
          nominee={nominee}
          isSelected={votedNomineeId === nominee._id}
          onVote={(nomineeId) => onVote(categoryId, nomineeId)}
          voteCount={nominee.voteCount}
          isLeader={leaderboard?.[0]?._id === nominee._id}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
