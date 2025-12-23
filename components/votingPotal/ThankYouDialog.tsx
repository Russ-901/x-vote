"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Trophy, Music, Share2, Twitter } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

interface ThankYouDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  votes: Record<string, Id<"nominees">>;
  categories: Array<{
    _id: Id<"categories">;
    name: string;
  }>;
}

export function ThankYouDialog({
  open,
  onOpenChange,
  votes,
  categories,
}: ThankYouDialogProps) {
  const handleShare = async () => {
    const shareText = `I just voted in the Twitta Malawi Awards 2024! 🏆`;

    if (navigator.share) {
      await navigator.share({
        title: "Twitta Malawi Awards 2024",
        text: shareText,
        url: window.location.href,
      });
    } else {
      await navigator.clipboard.writeText(
        `${shareText} ${window.location.href}`
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <Trophy className="h-10 w-10 text-primary" />
          </div>
          <DialogTitle className="text-center text-2xl font-display">
            Thank You for Voting! 🎉
          </DialogTitle>
          <DialogDescription className="text-center">
            Your votes have been recorded and will help decide the winners.
          </DialogDescription>
        </DialogHeader>

        <div className="my-4 space-y-2 rounded-lg bg-muted p-4">
          <p className="text-sm font-medium">Your Votes:</p>
          {categories.map((category) => (
            <div
              key={category._id}
              className="flex items-center justify-between"
            >
              <span className="text-sm text-muted-foreground">
                {category.name}
              </span>
              {votes[category._id] ? (
                <Badge variant="secondary" className="text-xs">
                  Voted ✓
                </Badge>
              ) : (
                <Badge variant="outline" className="text-xs">
                  Pending
                </Badge>
              )}
            </div>
          ))}
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row sm:justify-center">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={handleShare}>
            <Share2 className="mr-2 h-4 w-4" />
            Share
          </Button>
        </DialogFooter>

        <div className="mt-4 border-t pt-4">
          <p className="text-center text-xs text-muted-foreground">
            Results will be announced soon. Follow @TwittaMalawi for updates!
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
