import { Check, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { NomineeCardProps } from "@/types/voting";
import { useCallback } from "react";
import { formatNumber } from "@/lib/utils";
import Image from "next/image";

export function NomineeCard({
  nominee,
  isSelected,
  onVote,
  voteCount,
  isLeader,
  disabled,
}: NomineeCardProps) {
  const handleVote = useCallback(async () => {
    if (disabled) return;

    try {
      await onVote(nominee._id);
    } catch (error) {
      // Error handling is in the service layer
    }
  }, [nominee._id, onVote, disabled]);

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-xl border transition-all duration-300",
        isSelected
          ? "border-primary bg-card shadow-lg shadow-primary/20"
          : "border-border bg-card hover:border-primary/50 hover:shadow-md"
      )}
      aria-disabled={disabled}
    >
      <div className="relative aspect-square overflow-hidden">
        <Image
          fill
          src={nominee.profileImageUrl || "/placeholder.png"}
          alt={nominee.twitterDisplayName}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />

        {isLeader && (
          <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-yellow-500/90 px-2 py-1 text-xs font-bold text-black">
            <Crown className="h-3.5 w-3.5" />
            Leading
          </div>
        )}

        {isSelected && (
          <div className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-primary">
            <Check className="h-5 w-5 text-primary-foreground" />
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-display text-xl tracking-wide">
          {nominee.twitterDisplayName}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          @{nominee.twitterHandle}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <Badge variant="outline" className="tabular-nums text-xs">
            {formatNumber(voteCount)} votes
          </Badge>
        </div>

        <Button
          variant={isSelected ? "default" : "outline"}
          className={cn(
            "mt-4 w-full transition-all",
            isSelected && "bg-primary text-primary-foreground"
          )}
          onClick={handleVote}
          disabled={disabled}
          aria-label={`Vote for ${nominee.twitterDisplayName}`}
        >
          {isSelected ? (
            <>
              <Check className="mr-2 h-4 w-4" />
              Voted ✓
            </>
          ) : (
            "Vote"
          )}
        </Button>
      </div>
    </div>
  );
}
