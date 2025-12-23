import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Trophy, BarChart3, Users } from "lucide-react";

interface AdminStatsProps {
  preloadedStats: {
    totalCategories: number;
    totalNominees: number;
    totalVotes: number;
    pendingApprovals: number;
    userRole: string;
  };
}

export function AdminStats({ preloadedStats }: AdminStatsProps) {
  const {
    totalCategories,
    totalNominees,
    totalVotes,
    pendingApprovals,
    userRole,
  } = preloadedStats;

  return (
    <div className="flex flex-col gap-4">
      <Card
        className={cn(
          "max-w-sm",
          userRole === "super_admin" && "bg-primary/10"
        )}
      >
        <CardHeader>
          <CardTitle>Total Categories</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <Trophy className="text-2xl" />
          <div className="text-xl font-semibold">{totalCategories}</div>
        </CardContent>
      </Card>

      <Card
        className={cn(
          "max-w-sm",
          userRole === "super_admin" && "bg-primary/10"
        )}
      >
        <CardHeader>
          <CardTitle>Total Nominees</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <Users className="text-2xl" />
          <div className="text-xl font-semibold">{totalNominees}</div>
        </CardContent>
      </Card>

      <Card
        className={cn(
          "max-w-sm",
          userRole === "super_admin" && "bg-primary/10"
        )}
      >
        <CardHeader>
          <CardTitle>Total Votes</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <BarChart3 className="text-2xl" />
          <div className="text-xl font-semibold">
            {totalVotes.toLocaleString()}
          </div>
        </CardContent>
      </Card>

      {userRole === "super_admin" && (
        <Card className="max-w-sm bg-primary/10">
          <CardHeader>
            <CardTitle>Pending Approvals</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-2xl font-semibold">{pendingApprovals}</div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
