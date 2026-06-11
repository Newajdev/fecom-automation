"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { routes } from "@/constants/routes";
import type { AuthUser } from "@/features/auth/types/auth.types";
import type { NavSection } from "@/types/dashboard.types";
import { DashboardMobileSidebar } from "./dashboard-mobile-sidebar";
import { DashboardUserMenu } from "./dashboard-user-menu";

type DashboardTopbarProps = {
  navSections: NavSection[];
  user: AuthUser | undefined;
};

function getPageTitle(pathname: string, sections: NavSection[]): string {
  for (const section of sections) {
    for (const item of section.items) {
      if (
        pathname === item.href ||
        (item.href !== routes.dashboard && pathname.startsWith(item.href))
      ) {
        return item.label;
      }
    }
  }

  return "Dashboard";
}

export function DashboardTopbar({ navSections, user }: DashboardTopbarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const pageTitle = useMemo(
    () => getPageTitle(pathname, navSections),
    [pathname, navSections],
  );

  useEffect(() => {
    const checkViewport = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkViewport();
    window.addEventListener("resize", checkViewport);

    return () => {
      window.removeEventListener("resize", checkViewport);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="flex h-14 items-center gap-3 px-4 md:px-6">
        <Sheet open={isOpen && isMobile} onOpenChange={setIsOpen}>
          <SheetTrigger
            className="md:hidden"
            render={
              <Button variant="outline" size="icon" aria-label="Open navigation" />
            }
          >
            <Menu />
          </SheetTrigger>

          <SheetContent side="left" className="w-72 p-0" showCloseButton>
            <DashboardMobileSidebar
              navSections={navSections}
              user={user}
              onNavigate={() => setIsOpen(false)}
            />
          </SheetContent>
        </Sheet>

        <Link
          href={routes.dashboard}
          className="flex items-center gap-2 md:hidden"
        >
          <div className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Store className="size-4" />
          </div>
          <span className="text-sm font-semibold">F-Commerce</span>
        </Link>

        <Separator orientation="vertical" className="hidden h-6 md:block" />

        <div className="hidden min-w-0 md:block">
          <p className="text-xs text-muted-foreground">Workspace</p>
          <h2 className="truncate text-sm font-semibold">{pageTitle}</h2>
        </div>

        <div className="ml-auto flex flex-1 items-center justify-end gap-3 md:max-w-md md:flex-none lg:max-w-lg">
          <div className="relative hidden w-full sm:block md:flex-1">
            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search orders, customers..."
              className="h-9 pl-9"
            />
          </div>

          {user ? <DashboardUserMenu user={user} /> : null}
        </div>
      </div>
    </header>
  );
}
