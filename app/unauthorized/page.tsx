import { Button } from "@/components/ui/button";
import { SignOutButton } from "@clerk/nextjs";
import { ShieldAlert, LogOut, Home } from "lucide-react";
import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 text-center">
      <div className="mb-6 rounded-full bg-destructive/10 p-6">
        <ShieldAlert className="h-12 w-12 text-destructive" />
      </div>

      <h1 className="text-4xl font-bold tracking-tight">403 - Access Denied</h1>
      <p className="mt-4 text-lg text-muted-foreground max-w-125">
        You are currently signed in, but your account does not have the
        permissions required to access the admin dashboard.
      </p>

      <div className="mt-10 flex flex-wrap gap-4 justify-center">
        <Button asChild variant="outline">
          <Link href="/">
            <Home className="mr-2 h-4 w-4" />
            Back to Home
          </Link>
        </Button>

        <SignOutButton>
          <Button variant="destructive">
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out & Switch Account
          </Button>
        </SignOutButton>
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        If you believe this is an error, please contact your system
        administrator.
      </p>
    </div>
  );
}
