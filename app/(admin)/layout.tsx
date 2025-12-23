import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { RoleIndicator } from "@/components/admin/RoleIndicator";
import { auth } from "@clerk/nextjs/server";
import { UserRole } from "@/convex/authorization";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Auth is already handled by middleware, so we can safely access user data
  const { sessionClaims } = await auth();

  // Get role from JWT metadata
  const metadata = sessionClaims?.metadata as { role?: UserRole };
  const role = metadata?.role ?? "voter";

  // This should never happen due to middleware, but keep as safety check
  if (role !== "super_admin" && role !== "moderator") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Access Denied</h1>
          <p className="mt-2 text-muted-foreground">
            You don&apos;t have permission to access the admin area.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <AdminSidebar role={role} />
      <main className="flex-1 overflow-y-auto">
        <div className="container mx-auto p-6">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-3xl font-bold">Admin Portal</h1>
            <RoleIndicator role={role} />
          </div>          
          {children}
        </div>
      </main>
    </div>
  );
}
