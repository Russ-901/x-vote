import type { Id } from "@/convex/_generated/dataModel";

// Core entities
export interface Category {
  _id: Id<"categories">;
  name: string;
  description?: string;
  //emoji?: string;
  isActive: boolean;
  displayOrder: number;
}

export interface Nominee {
  _id: Id<"nominees">;
  twitterHandle: string;
  twitterDisplayName: string;
  profileImageUrl?: string;
  categoryId: Id<"categories">;
  voteCount: number;
  isApproved: boolean;
}

export interface VoteRecord {
  categoryId: Id<"categories">;
  nomineeId: Id<"nominees">;
}

// API response types
export interface LeaderboardEntry {
  nominee: Nominee;
  votes: number;
  position: number;
  isLeader: boolean;
}

// Props types
export interface NomineeCardProps {
  nominee: Nominee;
  isSelected: boolean;
  onVote: (nomineeId: Id<"nominees">) => Promise<void>;
  voteCount: number;
  isLeader: boolean;
  disabled: boolean;
}

export interface CategorySectionProps {
  category: Category;
  index: number;
  openCategory: string;
  onOpenChange: (id: string) => void;
  votes: Record<string, Id<"nominees">>;
  onVote: (categoryId: Id<"categories">, nomineeId: Id<"nominees">) => Promise<void>;
  voterId: string | null;
}