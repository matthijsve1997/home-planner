"use client";

import { ChevronRight, House, Settings } from "lucide-react";
import Link from "next/link";
import { MODULES } from "@/components/shell/app-schil";
import { PaginaKop } from "@/components/shell/pagina-kop";
import * as t from "@/lib/teksten";

export function Meer() {
  const items = [
    {
      href: "/ruimtes",
      label: t.navigatie.ruimtes,
      icoon: House,
      uitleg: "Voortgang, keuzes en producten per ruimte.",
    },
    ...MODULES,
    { href: "/instellingen", label: t.navigatie.instellingen, icoon: Settings, uitleg: t.meer.instellingen },
  ];
  return (
    <>
      <PaginaKop titel={t.meer.titel} />
      <ul className="divide-y rounded-xl border">
        {items.map(({ href, label, icoon: Icoon, uitleg }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-3 p-3 hover:bg-muted/60">
              <Icoon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{label}</span>
                <span className="block text-sm text-muted-foreground">{uitleg}</span>
              </span>
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export function KomtLater({ href }: { href: string }) {
  const m = MODULES.find((x) => x.href === href);
  if (!m) return null;
  return (
    <>
      <PaginaKop titel={m.label} ondertitel={m.uitleg} />
      <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">
        {t.meer.komtLater(m.fase)}
      </p>
    </>
  );
}
