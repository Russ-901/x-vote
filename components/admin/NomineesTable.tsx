"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { CheckCircle, XCircle, Edit, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Id } from "@/convex/_generated/dataModel";
import Image from "next/image";

export function NomineesTable() {
  const [selectedIds, setSelectedIds] = useState<Id<"nominees">[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const categories = useQuery(api.categories.list);
  const nominees = useQuery(api.nominees.listAll);

  // Loading state
  const isLoading = categories === undefined || nominees === undefined;

  // Error state
  const error = categories === null || nominees === null;

  // Mutations
  const approveNominee = useMutation(api.nominees.approve);
  const deleteNominee = useMutation(api.nominees.deleteNominee);

  // Filter nominees
  const filteredNominees =
    categoryFilter === "all"
      ? nominees || []
      : (nominees || []).filter((n) => n.categoryId === categoryFilter);

  // Selection handlers
  const handleSelectAll = (checked: boolean) => {
    if (!filteredNominees) return;
    setSelectedIds(checked ? filteredNominees.map((n) => n._id) : []);
  };

  const handleSelect = (nomineeId: Id<"nominees">, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? [...prev, nomineeId] : prev.filter((id) => id !== nomineeId)
    );
  };

  // Bulk actions
  const handleApproveSelected = async () => {
    if (!selectedIds.length) return;
    try {
      await Promise.all(
        selectedIds.map((id) => approveNominee({ nomineeId: id }))
      );
      toast.success(`Approved ${selectedIds.length} nominees`);
      setSelectedIds([]);
    } catch (error) {
      toast.error("Failed to approve");
    }
  };

  const handleDeleteSelected = async () => {
    if (!selectedIds.length) return;
    if (!confirm(`Delete ${selectedIds.length} nominees?`)) return;

    try {
      await Promise.all(
        selectedIds.map((id) => deleteNominee({ nomineeId: id }))
      );
      toast.success(`Deleted ${selectedIds.length} nominees`);
      setSelectedIds([]);
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  // Individual actions
  const handleApprove = async (nomineeId: Id<"nominees">) => {
    try {
      await approveNominee({ nomineeId });
      toast.success("Nominee approved");
    } catch (error) {
      toast.error("Failed to approve");
    }
  };

  const handleDelete = async (nomineeId: Id<"nominees">) => {
    if (!confirm("Delete this nominee?")) return;
    try {
      await deleteNominee({ nomineeId });
      toast.success("Nominee deleted");
    } catch (error) {
      toast.error("Failed to delete");
    }
  };

  // Loading skeleton
  if (isLoading) {
    return <NomineesTableSkeleton />;
  }

  // Error state
  if (error) {
    return (
      <div className="text-center py-8 text-destructive">
        <p>Failed to load nominees</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => window.location.reload()}
        >
          Retry
        </Button>
      </div>
    );
  }

  const allSelected =
    selectedIds.length === filteredNominees.length &&
    filteredNominees.length > 0;

  return (
    <div className="space-y-4">
      {/* Filters and Bulk Actions */}
      <div className="flex items-center justify-between">
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {categories?.map((cat) => (
              <SelectItem key={cat._id} value={cat._id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedIds.length > 0 && (
          <div className="flex gap-2">
            <Button size="sm" onClick={handleApproveSelected}>
              <CheckCircle className="mr-2 h-4 w-4" />
              Approve ({selectedIds.length})
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={handleDeleteSelected}
            >
              <XCircle className="mr-2 h-4 w-4" />
              Delete ({selectedIds.length})
            </Button>
          </div>
        )}
      </div>

      {/* Nominees Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>Profile</TableHead>
              <TableHead>Twitter Handle</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-center">Votes</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="w-32 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredNominees.map((nominee) => {
              const isSelected = selectedIds.includes(nominee._id);
              const category = categories?.find(
                (c) => c._id === nominee.categoryId
              );

              return (
                <TableRow
                  key={nominee._id}
                  className={isSelected ? "bg-muted/50" : ""}
                >
                  <TableCell>
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) =>
                        handleSelect(nominee._id, !!checked)
                      }
                    />
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-3">
                      {nominee.profileImageUrl ? (
                        <Image
                          width={100}
                          height={100}
                          src={nominee.profileImageUrl}
                          alt={nominee.twitterDisplayName}
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center text-sm font-medium">
                          {nominee.twitterDisplayName[0]?.toUpperCase() || "@"}
                        </div>
                      )}
                      <div>
                        <div className="font-medium">
                          {nominee.twitterDisplayName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(nominee.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="font-mono">
                    {nominee.twitterHandle}
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline">
                      {category?.name || "Unknown"}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-center font-medium">
                    {nominee.voteCount.toLocaleString()}
                  </TableCell>

                  <TableCell className="text-center">
                    <Badge
                      variant={nominee.isApproved ? "default" : "secondary"}
                      className={
                        nominee.isApproved
                          ? "bg-green-500 hover:bg-green-600"
                          : ""
                      }
                    >
                      {nominee.isApproved ? "Approved" : "Pending"}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-center gap-2">
                      {!nominee.isApproved && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleApprove(nominee._id)}
                        >
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(nominee._id)}
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => toast.info("Edit coming soon")}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {filteredNominees.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="mx-auto h-12 w-12 mb-4 opacity-50" />
            <p>No nominees found</p>
            <p className="text-sm mt-1">
              {categoryFilter === "all"
                ? "Start by adding some nominees."
                : "No nominees in this category yet."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// Loading skeleton
function NomineesTableSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Skeleton className="h-4 w-4" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-4 w-24" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-4 w-32" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-4 w-24" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-4 w-16" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-4 w-20" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-4 w-24" />
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton className="h-4 w-4" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-10 w-10 rounded-full" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-32" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-16" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-8 w-8" />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
