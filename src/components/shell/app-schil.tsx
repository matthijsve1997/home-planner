"use client";

import {
  CalendarDays,
  ClipboardCheck,
  Contact,
  FolderArchive,
  GanttChart,
  House,
  LayoutDashboard,
  ListTodo,
  MoreHorizontal,
  Plus,
  Settings,
  ShoppingCart,
  Sparkles,
  CircleHelp,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ActiviteitPaneel } from "@/components/planning/activiteit-paneel";
import { ImpactVoorbeeldPaneel } from "@/components/planning/impact-voorbeeld";
import { openActiviteit } from "@/components/planning/paneel-store";
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { usePlanning } from "@/lib/project-store";
import * as t from "@/lib/teksten";
import { cn } from "@/lib/utils";
import { Toaster } from "./toast";

const HOOFD = [
  { href: "/overzicht", label: t.navigatie.overzicht, icoon: LayoutDashboard },
  { href: "/planning", label: t.navigatie.planning, icoon: ListTodo },
  { href: "/agenda", label: t.navigatie.agenda, icoon: CalendarDays },
  { href: "/ruimtes", label: t.navigatie.ruimtes, icoon: House },
];

export const MODULES = [
  { href: "/inkoop", label: t.navigatie.inkoop, icoon: ShoppingCart, uitleg: t.meer.inkoop, fase: "Fase 4" },
  { href: "/keuzes", label: t.navigatie.keuzes, icoon: CircleHelp, uitleg: t.meer.keuzes, fase: "Fase 4" },
  {
    href: "/opleverpunten",
    label: t.navigatie.opleverpunten,
    icoon: ClipboardCheck,
    uitleg: t.meer.opleverpunten,
    fase: "Fase 6",
  },
  {
    href: "/archief",
    label: "Archief",
    icoon: FolderArchive,
    uitleg: "Documenten en foto's.",
    fase: "Fase 4",
  },
  {
    href: "/contacten",
    label: t.navigatie.contacten,
    icoon: Contact,
    uitleg: t.meer.contacten,
    fase: "Fase 3",
  },
];

function actief(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSchil({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const stand = usePlanning();
  const [snel, zetSnel] = useState(false);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside
        className="sticky top-0 hidden h-dvh flex-col gap-1 border-r bg-sidebar p-3 lg:flex"
        aria-label={t.navigatie.hoofdmenu}
      >
        <p className="truncate px-2 pt-2 pb-4 font-semibold">{stand?.data.project.naam ?? t.app.naam}</p>
        <nav className="flex flex-col gap-0.5">
          {HOOFD.map((i) => (
            <ZijLink key={i.href} {...i} actief={actief(pathname, i.href)} />
          ))}
          <div className="my-2 border-t" />
          {MODULES.map((i) => (
            <ZijLink key={i.href} {...i} actief={actief(pathname, i.href)} />
          ))}
          <div className="my-2 border-t" />
          <ZijLink
            href="/instellingen"
            label={t.navigatie.instellingen}
            icoon={Settings}
            actief={actief(pathname, "/instellingen")}
          />
        </nav>
        <div className="mt-auto flex flex-col gap-2">
          <Link
            href="/assistent"
            className="flex h-10 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground"
          >
            <Sparkles className="size-4" aria-hidden />
            {t.navigatie.assistent}
          </Link>
          <button
            type="button"
            onClick={() => zetSnel(true)}
            className="flex h-10 items-center gap-2 rounded-lg border px-3 text-sm font-medium hover:bg-muted"
          >
            <Plus className="size-4" aria-hidden />
            {t.navigatie.toevoegen}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        {stand?.data.voorbeeld && (
          <p
            className="bg-warning-soft px-4 py-1.5 pt-[max(0.375rem,env(safe-area-inset-top))] text-center text-xs text-warning-ink"
            data-testid="voorbeeld-banner"
          >
            {t.app.voorbeeldBanner}
          </p>
        )}
        <main
          className={cn(
            "mx-auto w-full min-w-0 flex-1 px-4 pb-32 lg:px-8 lg:pb-12",
            pathname !== "/planning/tijdlijn" && "max-w-5xl",
          )}
        >
          {children}
        </main>
      </div>

      {/* AI-knop zwevend rechtsonder boven de tabbalk (IA §2) */}
      {pathname !== "/assistent" && (
        <Link
          href="/assistent"
          aria-label={t.navigatie.assistent}
          className="fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg lg:hidden"
        >
          <Sparkles className="size-5" aria-hidden />
        </Link>
      )}

      <nav
        aria-label={t.navigatie.hoofdmenu}
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 pb-safe backdrop-blur lg:hidden"
      >
        <ul className="mx-auto grid h-16 max-w-lg grid-cols-5">
          <TabLink
            href="/overzicht"
            label={t.navigatie.overzicht}
            icoon={LayoutDashboard}
            actief={actief(pathname, "/overzicht")}
          />
          <TabLink
            href="/planning"
            label={t.navigatie.planning}
            icoon={GanttChart}
            actief={actief(pathname, "/planning")}
          />
          <li className="flex items-center justify-center">
            <button
              type="button"
              aria-label={t.navigatie.toevoegen}
              onClick={() => zetSnel(true)}
              className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground"
            >
              <Plus className="size-6" aria-hidden />
            </button>
          </li>
          <TabLink
            href="/agenda"
            label={t.navigatie.agenda}
            icoon={CalendarDays}
            actief={actief(pathname, "/agenda")}
          />
          <TabLink
            href="/meer"
            label={t.navigatie.meer}
            icoon={MoreHorizontal}
            actief={["/meer", "/ruimtes", "/instellingen", ...MODULES.map((m) => m.href)].some((h) =>
              actief(pathname, h),
            )}
          />
        </ul>
      </nav>

      <SnelToevoegen open={snel} onOpenChange={zetSnel} />
      <ActiviteitPaneel />
      <ImpactVoorbeeldPaneel />
      <Toaster />
    </div>
  );
}

function ZijLink({
  href,
  label,
  icoon: Icoon,
  actief,
}: {
  href: string;
  label: string;
  icoon: typeof House;
  actief: boolean;
}) {
  return (
    <Link
      href={href}
      aria-current={actief ? "page" : undefined}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-lg px-2 text-sm",
        actief
          ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
          : "text-muted-foreground hover:bg-muted",
      )}
    >
      <Icoon className="size-4" aria-hidden />
      {label}
    </Link>
  );
}

function TabLink({
  href,
  label,
  icoon: Icoon,
  actief,
}: {
  href: string;
  label: string;
  icoon: typeof House;
  actief: boolean;
}) {
  return (
    <li>
      <Link
        href={href}
        aria-current={actief ? "page" : undefined}
        className={cn(
          "flex h-full flex-col items-center justify-center gap-1 text-xs font-medium",
          actief ? "text-primary" : "text-muted-foreground",
        )}
      >
        <Icoon className={cn("size-6", actief && "stroke-[2.5]")} aria-hidden />
        {label}
      </Link>
    </li>
  );
}

/** Plusknop: in het prototype alleen "iets is veranderd"; nieuwe records komen in Fase 3. */
function SnelToevoegen({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const stand = usePlanning();
  const lopend = stand
    ? stand.data.activiteiten
        .filter((a) => a.status !== "afgerond" && a.status !== "geannuleerd" && a.duur > 0)
        .sort((x, y) => (x.geplandeStart ?? "").localeCompare(y.geplandeStart ?? ""))
        .slice(0, 8)
    : [];
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader className="text-left!">
          <DrawerTitle>Wat is er veranderd?</DrawerTitle>
          <DrawerDescription>
            Kies het werk waar het om gaat. Nieuwe activiteiten, afspraken en producten toevoegen kan vanaf
            Fase 3.
          </DrawerDescription>
        </DrawerHeader>
        <ul className="overflow-y-auto px-4 pb-safe">
          {lopend.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                className="w-full border-b py-3 text-left"
                onClick={() => {
                  onOpenChange(false);
                  openActiviteit(a.id);
                }}
              >
                {a.titel}
              </button>
            </li>
          ))}
          <li>
            <Link
              href="/assistent"
              onClick={() => onOpenChange(false)}
              className="flex items-center gap-2 py-3 font-medium"
            >
              <Sparkles className="size-4" aria-hidden /> Of vertel het de assistent
            </Link>
          </li>
        </ul>
      </DrawerContent>
    </Drawer>
  );
}
