"use client";

//import { ChevronDown } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { NomineeGrid } from "@/components/votingPotal/NomineeGrid";
import { cn } from "@/lib/utils";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Category, CategorySectionProps } from "@/types/voting";
import { Leaderboard } from "@/components/votingPotal/Leaderboard";
import { Doc } from "@/convex/_generated/dataModel";

export function CategorySection({
  category,
  index,
  openCategory,
  onOpenChange,
  votes,
  onVote,
  voterId,
}: CategorySectionProps) {
  const isVoted = !!votes[category._id];
  const votedNomineeId = votes[category._id];

  // Data fetching
  const nominees = useQuery(api.nominees.getNomineesByCategory, {
    categoryId: category._id,
  });

  const leaderboard = useQuery(api.votes.getLeaderboard, {
    categoryId: category._id,
    limit: 5,
  });

  const hasVoted = useQuery(
    api.votes.hasVotedInCategory,
    voterId ? { categoryId: category._id, voterId } : "skip"
  );

  const votedNominee = nominees?.find((n) => n._id === votedNomineeId);

  return (
    <Accordion
      type="single"
      collapsible
      value={openCategory}
      onValueChange={onOpenChange}
      className="space-y-4"
    >
      <AccordionItem
        value={category._id}
        className={cn(
          "overflow-hidden rounded-xl border transition-all duration-300",
          isVoted || hasVoted
            ? "border-primary/50 bg-card"
            : "border-border bg-card hover:border-muted-foreground/30"
        )}
      >
        <AccordionTrigger className="px-6 py-4 hover:no-underline">
          <CategoryHeader
            category={category}
            index={index}
            isVoted={isVoted || !!hasVoted}
            votedNominee={votedNominee}
          />
        </AccordionTrigger>
        <AccordionContent className="px-6 pb-6">
          {leaderboard && <Leaderboard entries={leaderboard} />}
          <NomineeGrid
            nominees={nominees}
            categoryId={category._id}
            votedNomineeId={votedNomineeId}
            onVote={onVote}
            leaderboard={leaderboard}
            disabled={isVoted || !!hasVoted}
          />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}

interface CategoryHeaderProps {
  category: Category;
  index: number;
  isVoted: boolean;
  votedNominee?: Doc<"nominees">;
}

function CategoryHeader({
  category,
  //index,
  isVoted,
  votedNominee,
}: CategoryHeaderProps) {
  return (
    <div className="flex flex-1 items-center gap-4">
      <div className="flex-1 text-left">
        <h2 className="font-display text-xl tracking-wide md:text-2xl">
          {category.name}
        </h2>
        {isVoted && votedNominee && (
          <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            Voted for:
            <Badge variant="secondary" className="font-normal">
              {votedNominee.twitterHandle}
            </Badge>
          </p>
        )}
      </div>
      {isVoted ? (
        <Badge className="bg-primary/20 text-primary">Voted ✓</Badge>
      ) : (
        <Badge variant="outline" className="text-muted-foreground">
          Pending
        </Badge>
      )}
      {/* <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform" /> */}
    </div>
  );
}
