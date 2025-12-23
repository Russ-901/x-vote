"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Trophy, Users, Settings, BarChart3, FilePlus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/convex/authorization";

interface AdminSidebarProps {
  role: UserRole;
}

export function AdminSidebar({ role }: AdminSidebarProps) {
  const pathname = usePathname();

  const superAdminItems = [
    { href: "/admin", label: "Dashboard", icon: BarChart3 },
    { href: "/admin/categories", label: "Categories", icon: Trophy },
    { href: "/admin/settings", label: "Settings", icon: Settings },
  ];

  const moderatorItems = [
    { href: "/admin", label: "Dashboard", icon: BarChart3 },
    { href: "/admin/nominees", label: "Nominees", icon: Users },
    { href: "/admin/nominees/new", label: "Add Nominee", icon: FilePlus },
  ];

  const items =
    role === "super_admin"
      ? [
          ...superAdminItems,
          ...moderatorItems.filter((i) => i.href !== "/admin"),
        ]
      : moderatorItems;

  return (
    <aside className="w-64 border-r border-border bg-card p-4">
      <nav className="space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
