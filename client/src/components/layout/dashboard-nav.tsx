"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { routes } from "@/constants/routes";
import { cn } from "@/lib/utils";
import type { NavSection } from "@/types/dashboard.types";

function isNavItemActive(pathname: string, href: string) {
  if (href === routes.dashboard) {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

type DashboardNavProps = {
  sections: NavSection[];
  onNavigate?: () => void;
};

export function DashboardNav({ sections, onNavigate }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <nav className="space-y-5">
      {sections.map((section, sectionIndex) => (
        <div key={section.title ?? `section-${sectionIndex}`}>
          {section.title ? (
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              {section.title}
            </p>
          ) : null}

          <ul className="space-y-0.5">
            {section.items.map((item) => {
              const isActive = isNavItemActive(pathname, item.href);
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive
                        ? "border-l-2 border-primary bg-accent text-foreground"
                        : "border-l-2 border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        isActive
                          ? "text-primary"
                          : "text-muted-foreground group-hover:text-foreground",
                      )}
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
