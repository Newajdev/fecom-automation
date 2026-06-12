"use client";

import { DashboardRouteGuard } from "@/features/auth/components/dashboard-route-guard";
import { useAuth } from "@/features/auth/providers/auth-provider";
import { filterDashboardNav } from "@/features/auth/utils/filter-dashboard-nav";
import type { Role } from "@/features/auth/rbac/roles";
import { DashboardSidebar } from "./dashboard-sidebar";
import { DashboardTopbar } from "./dashboard-topbar";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const navSections = filterDashboardNav(user?.role as Role | undefined);

  return (
    <div className="flex min-h-screen bg-muted/40">
      <DashboardSidebar navSections={navSections} user={user} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar navSections={navSections} user={user} />
        <main className="flex-1 p-4 md:p-6">
          <DashboardRouteGuard>{children}</DashboardRouteGuard>
        </main>
      </div>
    </div>
  );
}
