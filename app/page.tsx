import { VotingSkeleton } from "@/components/votingPotal/VotingSkeleton";
import { VotingLayout } from "@/components/votingPotal/VotingLayout";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export default function VotingPage() {
  return (
    <Suspense fallback={<VotingSkeleton />}>
      <VotingLayout />
    </Suspense>
  );
}
