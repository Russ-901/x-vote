import { TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Doc } from "@/convex/_generated/dataModel";
import { LeaderboardItem } from "./LeaderboardItem";

// Use Doc<"tableName"> to get the type for a Convex table
type Nominee = Doc<"nominees">;

interface LeaderboardEntry {
  nominee: Nominee;
  votes: number;
  position: number;
  isLeader: boolean;
}

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  isLoading?: boolean;
  className?: string;
}

/**
 * Displays a live leaderboard of nominees with their vote counts
 * @param entries - Array of leaderboard entries with position info
 * @param isLoading - Show skeleton loading state
 * @param className - Additional CSS classes
 */
export function Leaderboard({
  entries,
  isLoading = false,
  className,
}: LeaderboardProps) {
  if (isLoading) {
    return <LeaderboardSkeleton />;
  }

  if (!entries || entries.length === 0) {
    return (
      <div className="mb-4 rounded-lg border border-dashed border-border p-8 text-center">
        <p className="text-sm text-muted-foreground">No votes yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Be the first to vote!
        </p>
      </div>
    );
  }

  return (
    <section className={className} aria-label="Live voting leaderboard">
      <div className="mb-4 rounded-lg border border-border bg-muted/30 p-4">
        <header className="mb-3 flex items-center gap-2 text-sm font-medium">
          <TrendingUp className="h-4 w-4 text-primary" aria-hidden="true" />
          <h3>Live Leaderboard</h3>
          <Badge variant="outline" className="ml-auto text-xs">
            {entries.length} Nominees
          </Badge>
        </header>
        <ol className="space-y-2">
          {entries.map((entry) => (
            <LeaderboardItem
              key={entry.nominee._id}
              position={entry.position}
              name={entry.nominee.twitterDisplayName}
              votes={entry.votes}
              isLeader={entry.isLeader}
              nomineeId={entry.nominee._id}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}

function LeaderboardSkeleton() {
  return (
    <div className="mb-4 rounded-lg border border-border bg-muted/30 p-4">
      <div className="mb-3 flex items-center gap-2">
        <div className="h-4 w-4 animate-pulse rounded-full bg-muted" />
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
      </div>
      <div className="space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center justify-between px-3 py-2">
            <div className="flex items-center gap-3">
              <div className="h-6 w-6 animate-pulse rounded-full bg-muted" />
              <div className="h-4 w-40 animate-pulse rounded bg-muted" />
            </div>
            <div className="h-5 w-16 animate-pulse rounded-full bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}
