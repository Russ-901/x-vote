"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function TestConvexAuthPage() {
  const authTest = useQuery(api.admin.testAuth);

  return (
    <div className="container mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle>Convex Auth Test</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="bg-slate-100 p-4 rounded overflow-auto">
            {JSON.stringify(authTest, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
