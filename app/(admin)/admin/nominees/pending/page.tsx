// import { auth } from "@clerk/nextjs/server";
// import { redirect } from "next/navigation";
import { ApproveNominees } from "@/components/admin/ApproveNominees";

export default async function PendingApprovalsPage() {
//   const { sessionClaims } = await auth();
//   const role = sessionClaims?.metadata?.role as string;

//   // Check admin role
//   if (!["super_admin", "moderator"].includes(role)) {
//     redirect("/admin/unauthorized");
//   }

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight">Pending Approvals</h2>
        <p className="text-muted-foreground">
          Review and approve nominees before they appear in voting.
        </p>
      </div>

      <ApproveNominees />
    </div>
  );
}
