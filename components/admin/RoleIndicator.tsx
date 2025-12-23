import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Crown, UserPlus, ShieldCheck } from "lucide-react";

interface RoleIndicatorProps {
  role: keyof typeof RoleIcons;
}

const RoleIcons = {
  super_admin: Crown,
  moderator: ShieldCheck,
  voter: UserPlus,
} as const;

export function RoleIndicator({ role }: RoleIndicatorProps) {
  const Icon = RoleIcons[role];

  return (
    <Badge
      variant="secondary"
      className={cn("text-lg", role === "super_admin" && "text-primary")}
    >
      {Icon && <Icon className="h-4 w-4" />}
      <span className="ml-2">{role}</span>
    </Badge>
  );
}
