/* eslint-disable @typescript-eslint/no-explicit-any */
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { CreateCategoryForm } from "@/components/admin/CreateCategoryForm";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default async function CreateCategoryPage() {
  const { sessionClaims } = await auth();

  // Check role (super_admin only)
  const role = (sessionClaims?.metadata as any)?.role as string;
  if (role !== "super_admin") {
    redirect("/admin/unauthorized");
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Create New Category
        </h2>
        <p className="text-muted-foreground">
          Add a new voting category for users to nominate and vote on.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Category Details</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateCategoryForm />
        </CardContent>
      </Card>
    </div>
  );
}
