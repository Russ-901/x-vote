/* eslint-disable @typescript-eslint/no-explicit-any */
import { auth, clerkClient } from "@clerk/nextjs/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DebugAuthPage() {
  const { userId, sessionClaims } = await auth();

  // Try all possible metadata locations from JWT
  const metadata = (sessionClaims as any)?.metadata;
  const publicMetadata =
    (sessionClaims as any)?.publicMetadata ||
    (sessionClaims as any)?.public_metadata;
  const roleFromJWT = metadata?.role || publicMetadata?.role;
  // Also fetch from Clerk API as fallback
  let roleFromAPI = null;
  let clerkUserMetadata = null;
  if (userId) {
    try {
      const client = await clerkClient();
      const user = await client.users.getUser(userId);
      clerkUserMetadata = user.publicMetadata;
      roleFromAPI = (user.publicMetadata as any)?.role;
    } catch (error) {
      console.error("Error fetching from Clerk:", error);
    }
  }

  const finalRole = roleFromJWT || roleFromAPI;

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Auth Debug Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold">User ID:</h3>
            <pre className="mt-2 rounded bg-slate-100 p-4">
              {userId || "Not authenticated"}
            </pre>
          </div>

          <div>
            <h3 className="font-semibold">All Session Claims Keys:</h3>
            <pre className="mt-2 rounded bg-slate-100 p-4">
              {JSON.stringify(Object.keys(sessionClaims || {}), null, 2)}
            </pre>
          </div>

          <div>
            <h3 className="font-semibold">Session Claims (Full):</h3>
            <pre className="mt-2 rounded bg-slate-100 p-4 overflow-auto max-h-60">
              {JSON.stringify(sessionClaims, null, 2)}
            </pre>
          </div>

          <div>
            <h3 className="font-semibold">Metadata (from JWT):</h3>
            <pre className="mt-2 rounded bg-slate-100 p-4">
              {metadata
                ? JSON.stringify(metadata, null, 2)
                : "❌ Not found in JWT"}
            </pre>
          </div>

          <div>
            <h3 className="font-semibold">Public Metadata:</h3>
            <pre className="mt-2 rounded bg-slate-100 p-4">
              {publicMetadata
                ? JSON.stringify(publicMetadata, null, 2)
                : "❌ Not found"}
            </pre>
          </div>

          <div>
            <h3 className="font-semibold">Detected Role:</h3>
            <pre className="mt-2 rounded bg-slate-100 p-4">
              {finalRole || "❌ No role found"}
            </pre>
          </div>

          <div className="border-t pt-4">
            <h3 className="font-semibold mb-2 text-red-600">
              🔴 Issue Detected:
            </h3>
            <p className="text-sm mb-3">
              Metadata is not in the JWT token. You need to configure a JWT
              template in Clerk.
            </p>
            <h3 className="font-semibold mb-2">Next Steps:</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm">
              <li>Go to Clerk Dashboard → JWT Templates</li>
              <li>Create new template named &quot;convex&quot;</li>
              <li>
                Add:{" "}
                <code className="bg-slate-200 px-1">{`{"metadata": {{user.public_metadata}}}`}</code>
              </li>
              <li>Save and sign out/in again</li>
              <li>Refresh this page</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
