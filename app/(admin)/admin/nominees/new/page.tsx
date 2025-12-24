import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { CreateNomineeForm } from "@/components/admin/CreateNomineeForm";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default async function CreateNomineePage() {
  const { userId } = await auth();

  // Just check if signed in (no role check for now)
  if (!userId) {
    redirect("/sign-in?redirect_url=/admin/nominees/new");
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Add New Nominee</h2>
        <p className="text-muted-foreground">
          Add a Twitter user to a voting category.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Nominee Details</CardTitle>
        </CardHeader>
        <CardContent>
          <CreateNomineeForm />
        </CardContent>
      </Card>
    </div>
  );
}
