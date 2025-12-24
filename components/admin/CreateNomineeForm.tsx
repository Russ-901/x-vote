"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

export function CreateNomineeForm() {
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState<Id<"categories"> | null>(null);
  const [twitterHandle, setTwitterHandle] = useState("");
  const [twitterDisplayName, setTwitterDisplayName] = useState("");
  const [profileImageUrl, setProfileImageUrl] = useState("");

  const categories = useQuery(api.categories.list);
  const createNominee = useMutation(api.nominees.nominate);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!selectedCategory) {
        toast.error("Please select a category");
        return;
      }

      await createNominee({
        categoryId: selectedCategory,
        twitterHandle,
        twitterDisplayName,
        profileImageUrl: profileImageUrl || undefined,
        nominatedBy: "admin", // Mark as admin-added
      });

      toast.success("Nominee added successfully!");

      // Reset form
      setSelectedCategory(null);
      setTwitterHandle("");
      setTwitterDisplayName("");
      setProfileImageUrl("");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to add nominee";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <div className="space-y-2">
        <Label htmlFor="category">Category *</Label>
        <Select
          value={selectedCategory || undefined}
          onValueChange={(value: string) =>
            setSelectedCategory(value as Id<"categories">)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {categories?.map((category: { _id: Id<"categories">; name: string }) => (
              <SelectItem key={category._id} value={category._id}>
            {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="twitterHandle">Twitter Handle *</Label>
        <Input
          id="twitterHandle"
          value={twitterHandle}
          onChange={(e) => setTwitterHandle(e.target.value)}
          placeholder="@username"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="displayName">Display Name *</Label>
        <Input
          id="displayName"
          value={twitterDisplayName}
          onChange={(e) => setTwitterDisplayName(e.target.value)}
          placeholder="John Doe"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="profileImage">Profile Image URL (optional)</Label>
        <Input
          id="profileImage"
          type="url"
          value={profileImageUrl}
          onChange={(e) => setProfileImageUrl(e.target.value)}
          placeholder="https://example.com/avatar.jpg"
        />
      </div>

      <Button type="submit" disabled={loading || !selectedCategory}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Add Nominee
      </Button>
    </form>
  );
}
