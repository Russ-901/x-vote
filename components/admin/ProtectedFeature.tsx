import { UserRole } from "@/convex/authorization";
import { useUser } from "@clerk/nextjs";

interface ProtectedFeatureProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export function ProtectedFeature({
  allowedRoles,
  children,
  fallback = null,
}: ProtectedFeatureProps) {
  const { user } = useUser();
  const role = user?.publicMetadata?.role as UserRole | undefined;

  if (!role || !allowedRoles.includes(role)) {
    return fallback;
  }

  return <>{children}</>;
}
