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
import { CheckCircle2, AlertCircle } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";
import Image from "next/image";

interface ConfirmVotesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  votes: Record<string, Id<"nominees">>;
  categories: Array<{
    _id: Id<"categories">;
    name: string;
  }>;
  nominees: Array<{
    _id: Id<"nominees">;
    twitterDisplayName: string;
    twitterHandle: string;
    profileImageUrl?: string;
  }>;
  isSubmitting?: boolean;
}

export function ConfirmVotesDialog({
  open,
  onOpenChange,
  onConfirm,
  votes,
  categories,
  nominees,
  isSubmitting = false,
}: ConfirmVotesDialogProps) {
  const getNomineeById = (nomineeId: Id<"nominees">) => {
    return nominees.find((n) => n._id === nomineeId);
  };

  const allCategoriesVoted = categories.every((cat) => votes[cat._id]);
  const isLoadingNominees =
    nominees.length === 0 && Object.keys(votes).length > 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-display">
            Confirm Your Votes
          </DialogTitle>
          <DialogDescription className="text-center">
            Please review your selections before submitting
          </DialogDescription>
        </DialogHeader>

        {!allCategoriesVoted && (
          <div className="flex items-center gap-2 rounded-lg bg-yellow-500/10 p-3 text-sm text-yellow-600 dark:text-yellow-500">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              You haven&apos;t voted in all categories. You can still submit, but
              consider completing all votes.
            </span>
          </div>
        )}

        <div className="space-y-4">
          {isLoadingNominees ? (
            <div className="flex items-center justify-center py-8">
              <div className="flex items-center gap-2 text-muted-foreground">
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                <span>Loading your selections...</span>
              </div>
            </div>
          ) : (
            categories.map((category) => {
              const nomineeId = votes[category._id];
              const nominee = nomineeId ? getNomineeById(nomineeId) : null;

              return (
                <div
                  key={category._id}
                  className="rounded-lg border bg-card p-4"
                >
                  <h3 className="font-semibold text-sm text-muted-foreground mb-3">
                    {category.name}
                  </h3>

                  {nominee ? (
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-primary">
                        <Image
                          fill
                          src={nominee.profileImageUrl || "/placeholder.png"}
                          alt={nominee.twitterDisplayName}
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {nominee.twitterDisplayName}
                        </p>
                        <p className="text-sm text-muted-foreground truncate">
                          {nominee.twitterHandle}
                        </p>
                      </div>
                      <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">
                      No vote selected
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className="w-full sm:w-auto"
          >
            Go Back
          </Button>
          <Button
            onClick={onConfirm}
            disabled={
              isSubmitting ||
              isLoadingNominees ||
              Object.keys(votes).length === 0
            }
            className="w-full sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <span className="mr-2">Submitting...</span>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              </>
            ) : (
              "Confirm & Submit Votes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
