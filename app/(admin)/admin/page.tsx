/* eslint-disable @typescript-eslint/no-explicit-any */
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { api } from "@/convex/_generated/api";
// import { preloadQuery } from "convex/nextjs";
import Link from "next/link";
import { Button } from "@/components/ui/button";
// import { AdminStats } from "@/components/admin/AdminStats";

export default async function AdminDashboard() {
  const { sessionClaims } = await auth();
  const role = (sessionClaims?.metadata as any)?.role as string;

  if (!["super_admin", "moderator"].includes(role)) {
    redirect("/admin/unauthorized");
  }

//   const preloadedStats = await preloadQuery(api.admin.getDashboardStats);

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {/* <AdminStats preloadedStats={preloadedStats} /> */}

      {role === "super_admin" && (
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link href="/admin/categories/new">
              <Button className="w-full">Create New Category</Button>
            </Link>
            <Link href="/admin/nominees/approve">
              <Button variant="outline" className="w-full">
                Approve Pending Nominees
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
