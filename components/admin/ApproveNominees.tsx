"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { CheckCircle, XCircle, UserPlus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Id } from "@/convex/_generated/dataModel";
import Image from "next/image";


export function ApproveNominees() {
  const [selectedIds, setSelectedIds] = useState<Id<"nominees">[]>([]);

  const pendingNominees = useQuery(api.nominees.listAll);
  const categories = useQuery(api.categories.list);

  const approveNominee = useMutation(api.nominees.approve);
  const deleteNominee = useMutation(api.nominees.deleteNominee);

  // Handle selection
  const toggleSelect = (nomineeId: Id<"nominees">) => {
    setSelectedIds((prev) =>
      prev.includes(nomineeId)
        ? prev.filter((id) => id !== nomineeId)
        : [...prev, nomineeId]
    );
  };

  // Approve single nominee
  const handleApprove = async (nomineeId: Id<"nominees">) => {
    try {
      await approveNominee({ nomineeId });
      toast.success(
        `Approved @${
          pendingNominees?.find((n) => n._id === nomineeId)?.twitterHandle
        }`
      );
      setSelectedIds((prev) => prev.filter((id) => id !== nomineeId));
    } catch (error) {
      toast.error("Failed to approve");
    }
  };

  // Reject (delete) single nominee
  const handleReject = async (nomineeId: Id<"nominees">) => {
    if (!confirm("Reject this nominee? This will delete them.")) return;

    try {
      await deleteNominee({ nomineeId });
      toast.success("Nominee rejected");
      setSelectedIds((prev) => prev.filter((id) => id !== nomineeId));
    } catch (error) {
      toast.error("Failed to reject");
    }
  };

  // Bulk approve
  const handleBulkApprove = async () => {
    if (!selectedIds.length) return;

    try {
      await Promise.all(
        selectedIds.map((id) => approveNominee({ nomineeId: id }))
      );
      toast.success(`Approved ${selectedIds.length} nominees`);
      setSelectedIds([]);
    } catch (error) {
      toast.error("Bulk approve failed");
    }
  };

  // Bulk reject
  const handleBulkReject = async () => {
    if (!selectedIds.length) return;
    if (!confirm(`Reject ${selectedIds.length} nominees?`)) return;

    try {
      await Promise.all(
        selectedIds.map((id) => deleteNominee({ nomineeId: id }))
      );
      toast.success(`Rejected ${selectedIds.length} nominees`);
      setSelectedIds([]);
    } catch (error) {
      toast.error("Bulk reject failed");
    }
  };

  // Loading state
  if (pendingNominees === undefined) {
    return <ApproveNomineesSkeleton />;
  }

  // Empty state
  if (!pendingNominees || pendingNominees.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <UserPlus className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Pending Approvals</h3>
          <p className="text-muted-foreground">
            All nominees have been reviewed. Great job!
          </p>
        </CardContent>
      </Card>
    );
  }

  const allSelected = selectedIds.length === pendingNominees.length;

  return (
    <div className="space-y-6">
      {/* Stats and Bulk Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Badge variant="secondary" className="text-lg">
            {pendingNominees.length} Pending
          </Badge>
          {selectedIds.length > 0 && (
            <span className="text-sm text-muted-foreground">
              {selectedIds.length} selected
            </span>
          )}
        </div>

        {selectedIds.length > 0 && (
          <div className="flex gap-2">
            <Button size="sm" onClick={handleBulkApprove}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Approve Selected ({selectedIds.length})
            </Button>
            <Button size="sm" variant="destructive" onClick={handleBulkReject}>
              <XCircle className="mr-2 h-4 w-4" />
              Reject Selected
            </Button>
          </div>
        )}
      </div>

      {/* Pending Nominees Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {pendingNominees.map((nominee) => {
          const isSelected = selectedIds.includes(nominee._id);
          const category = categories?.find(
            (c) => c._id === nominee.categoryId
          );

          return (
            <Card
              key={nominee._id}
              className={`transition-all ${
                isSelected ? "ring-2 ring-primary" : ""
              }`}
            >
              <CardHeader className="flex flex-row items-center gap-3 pb-3">
                {nominee.profileImageUrl ? (
                  <Image
                    src={nominee.profileImageUrl}
                    alt={nominee.twitterDisplayName}
                    className="h-12 w-12 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center text-lg font-bold">
                    {nominee.twitterDisplayName[0]?.toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <CardTitle className="text-lg truncate">
                    {nominee.twitterDisplayName}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground truncate">
                    {nominee.twitterHandle}
                  </p>
                </div>
                <Checkbox
                  checked={isSelected}
                  onCheckedChange={() => toggleSelect(nominee._id)}
                />
              </CardHeader>

              <CardContent className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Category:</span>
                  <Badge variant="outline" className="truncate">
                    {category?.name || "Unknown"}
                  </Badge>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Submitted:</span>
                  <span>
                    {new Date(nominee.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => handleApprove(nominee._id)}
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleReject(nominee._id)}
                  >
                    <XCircle className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// Loading skeleton
function ApproveNomineesSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-48" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center gap-3">
              <Skeleton className="h-12 w-12 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-3 w-24" />
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <div className="flex gap-2 pt-2">
                <Skeleton className="h-9 flex-1" />
                <Skeleton className="h-9 flex-1" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
