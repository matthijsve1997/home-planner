"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as t from "@/lib/teksten";
import { cn } from "@/lib/utils";

export function PlanningTabs() {
  const pathname = usePathname();
  const tabs = [
    { href: "/planning", label: t.planning.lijst },
    { href: "/planning/tijdlijn", label: t.planning.tijdlijn },
  ];
  return (
    <nav aria-label="Weergave" className="flex rounded-lg bg-muted p-0.5 text-sm">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={pathname === tab.href ? "page" : undefined}
          className={cn(
            "rounded-md px-3 py-1",
            pathname === tab.href ? "bg-background font-medium shadow-sm" : "text-muted-foreground",
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
