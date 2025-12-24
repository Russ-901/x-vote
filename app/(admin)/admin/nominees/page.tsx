import { NomineesTable } from "@/components/admin/NomineesTable";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

export default async function NomineesPage() {
  //const { sessionClaims } = await auth();
//   const role = sessionClaims?.metadata?.role as string;

//   // Check if user is admin
//   if (!["super_admin", "moderator"].includes(role)) {
//     redirect("/admin/unauthorized");
//   }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Manage Nominees</h2>
          <p className="text-muted-foreground">
            View and manage all nominated users across categories.
          </p>
        </div>

        <Button asChild>
          <Link href="/admin/nominees/new">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Nominee
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Nominees</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <NomineesTable />
        </CardContent>
      </Card>
    </div>
  );
}
