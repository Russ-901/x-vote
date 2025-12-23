"use client"
import { useState } from "react";
import {  useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {  Edit, Trash2, ToggleLeft } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

interface Category {
  _id: Id<"categories">;
  name: string;
  description?: string;
  emoji?: string;
  displayOrder: number;
  isActive: boolean;
}

interface CategoriesTableProps {
  categories: Category[];
  userRole: "super_admin" | "moderator" | "voter";
  onCategoriesChange: () => void; // Callback to refresh parent data
}

export function CategoriesTable({
  categories,
  userRole,
  onCategoriesChange,
}: CategoriesTableProps) {
  const [selectedIds, setSelectedIds] = useState<Id<"categories">[]>([]);

  // Convex mutations
  const deleteCategory = useMutation(api.categories.deleteCategory);
  const toggleActive = useMutation(api.categories.toggleActive);

  // Selection handlers
  const handleRowSelect = (categoryId: Id<"categories">, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? [...prev, categoryId] : prev.filter((id) => id !== categoryId)
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(categories.map((cat) => cat._id));
    } else {
      setSelectedIds([]);
    }
  };

  const allSelected =
    selectedIds.length === categories.length && categories.length > 0;

  // Action handlers
  const handleDelete = async () => {
    if (selectedIds.length === 0) {
      toast.error("No categories selected");
      return;
    }

    if (
      !confirm(
        `Delete ${selectedIds.length} categor${
          selectedIds.length === 1 ? "y" : "ies"
        }? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      // Delete each category individually
      await Promise.all(
        selectedIds.map((id) => deleteCategory({ categoryId: id }))
      );

      toast.success(
        `${selectedIds.length} categor${
          selectedIds.length === 1 ? "y" : "ies"
        } deleted`
      );
      setSelectedIds([]);
      onCategoriesChange(); // Refresh parent data
    } catch (error) {
      console.error("Delete error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to delete categories"
      );
    }
  };

  const handleToggleActive = async (
    categoryId: Id<"categories">,
    currentStatus: boolean
  ) => {
    try {
      await toggleActive({ categoryId, isActive: !currentStatus });
      toast.success(`Category ${currentStatus ? "deactivated" : "activated"}`);
      onCategoriesChange(); // Refresh parent data
    } catch (error) {
      console.error("Toggle error:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to update category"
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="flex items-center justify-between rounded-lg border bg-muted/50 p-4">
          <span className="text-sm text-muted-foreground">
            {selectedIds.length} categor{selectedIds.length === 1 ? "y" : "ies"}{" "}
            selected
          </span>
          <div className="flex gap-2">
            {userRole === "super_admin" && (
              <Button variant="destructive" size="sm" onClick={handleDelete}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete Selected
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Categories Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all categories"
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-16 text-center">Emoji</TableHead>
              <TableHead className="w-20 text-center">Order</TableHead>
              <TableHead className="w-24 text-center">Status</TableHead>
              <TableHead className="w-32 text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {categories.map((category) => {
              const isSelected = selectedIds.includes(category._id);

              return (
                <TableRow
                  key={category._id}
                  className={cn(
                    "transition-colors",
                    isSelected && "bg-muted/50"
                  )}
                  onClick={(e) => {
                    // Toggle selection when clicking row, but not when clicking checkbox or buttons
                    const target = e.target as HTMLElement;
                    if (
                      !target.closest("td:first-child") &&
                      !target.closest("td:last-child")
                    ) {
                      handleRowSelect(category._id, !isSelected);
                    }
                  }}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) =>
                        handleRowSelect(category._id, !!checked)
                      }
                      aria-label={`Select ${category.name}`}
                    />
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{category.name}</span>
                    </div>
                  </TableCell>

                  <TableCell className="text-muted-foreground">
                    {category.description || "-"}
                  </TableCell>

                  <TableCell className="text-center text-2xl">
                    {category.emoji || "-"}
                  </TableCell>

                  <TableCell className="text-center">
                    <Badge variant="outline">{category.displayOrder}</Badge>
                  </TableCell>

                  <TableCell className="text-center">
                    <Badge
                      variant={category.isActive ? "default" : "secondary"}
                      className={cn(
                        "cursor-pointer",
                        category.isActive
                          ? "bg-green-500 hover:bg-green-600 text-white"
                          : "bg-gray-500 hover:bg-gray-600 text-white"
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleActive(category._id, category.isActive);
                      }}
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>

                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleToggleActive(category._id, category.isActive)
                        }
                        title={category.isActive ? "Deactivate" : "Activate"}
                      >
                        <ToggleLeft className="h-4 w-4" />
                      </Button>

                      {userRole === "super_admin" && (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              // Add edit functionality here
                              toast.info("Edit functionality coming soon");
                            }}
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>

                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setSelectedIds([category._id]);
                              handleDelete();
                            }}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {categories.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <p>No categories found.</p>
            <p className="text-sm mt-1">
              Create your first category to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
