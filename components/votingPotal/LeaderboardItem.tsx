import { Crown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Id } from "@/convex/_generated/dataModel";
import { formatNumber } from "@/lib/utils";

interface LeaderboardItemProps {
  position: number;
  name: string;
  votes: number;
  isLeader: boolean;
  nomineeId: Id<"nominees">;
}

export function LeaderboardItem({
  position,
  name,
  votes,
  isLeader,
  nomineeId,
}: LeaderboardItemProps) {
  const positionStyles = {
    0: "bg-primary text-primary-foreground",
    1: "bg-secondary text-secondary-foreground",
    2: "bg-accent text-accent-foreground",
  } as const;

  return (
    <li
      className={cn(
        "flex items-center justify-between rounded-md px-3 py-2 transition-all duration-300",
        isLeader && "bg-primary/10 border border-primary/30",
        !isLeader && "bg-muted/50 hover:bg-muted/70"
      )}
      data-nominee-id={nomineeId}
      aria-label={`${position + 1}. ${name} with ${formatNumber(
        votes
      )} votes`}
    >
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
            positionStyles[position as keyof typeof positionStyles] ||
              "bg-muted text-muted-foreground"
          )}
          aria-hidden="true"
        >
          {position + 1}
        </span>
        <span className="font-medium text-foreground">{name}</span>
        {isLeader && (
          <Crown
            className="h-4 w-4 text-yellow-500 animate-pulse"
            aria-label="Current leader"
          />
        )}
      </div>
      <Badge
        variant={isLeader ? "default" : "secondary"}
        className={cn("tabular-nums", isLeader && "bg-primary")}
        aria-live="polite"
      >
        {formatNumber(votes)} votes
      </Badge>
    </li>
  );
}
