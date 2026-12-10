import type { ReactNode } from "react";

export function PaginaKop({
  titel,
  ondertitel,
  acties,
}: {
  titel: string;
  ondertitel?: ReactNode;
  acties?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end gap-3 pt-6 pb-4">
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-2xl font-semibold tracking-tight">{titel}</h1>
        {ondertitel && <p className="text-sm text-muted-foreground first-letter:uppercase">{ondertitel}</p>}
      </div>
      {acties}
    </header>
  );
}
