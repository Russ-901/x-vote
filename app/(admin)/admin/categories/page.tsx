"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { redirect } from "next/navigation";
import { CategoriesTable } from "@/components/admin/CategoriesTable";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@clerk/nextjs";

export default function CategoriesPage() {
  const categories = useQuery(api.categories.list);
  const { sessionClaims } = useAuth();
  const role = (sessionClaims?.metadata as { role?: string })?.role as string;

  if (role !== "super_admin") {
    redirect("/admin/unauthorized");
  }

  return (
    <CategoriesTable
      categories={categories ?? []}
      userRole={role as any}
      onCategoriesChange={() => {}}
    />
  );
}
