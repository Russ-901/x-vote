"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export function CreateCategoryForm() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  //const [emoji, setEmoji] = useState("");
  const [displayOrder, setDisplayOrder] = useState(0);

  const createCategory = useMutation(api.admin.createCategory);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await createCategory({
        name,
        description,
        //emoji,
        displayOrder: Number(displayOrder),
      });

      toast.success("Category created successfully!");
      // Reset form
      setName("");
      setDescription("");
      //setEmoji("");
      setDisplayOrder(0);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create category";
      toast.error(message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <div className="space-y-2">
        <Label htmlFor="name">Category Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="flex gap-4">
        {/* <div className="flex-1 space-y-2">
          <Label htmlFor="emoji">Emoji</Label>
          <Input
            id="emoji"
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
            placeholder="👔"
            maxLength={2}
          />
        </div> */}

        <div className="flex-1 space-y-2">
          <Label htmlFor="order">Display Order</Label>
          <Input
            id="order"
            type="number"
            value={displayOrder}
            onChange={(e) => setDisplayOrder(Number(e.target.value))}
          />
        </div>
      </div>

      <Button type="submit">Create Category</Button>
    </form>
  );
}
