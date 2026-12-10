import type { Projectdata } from "@/domain/project/types";

/**
 * Toegang tot projectdata. Fase 1: localStorage met fictieve voorbeelddata.
 * Vanaf Fase 2 komt er een Supabase-implementatie achter dezelfde vorm.
 */
export interface ProjectRepository {
  laad(): Projectdata | null;
  bewaar(data: Projectdata): void;
  wis(): void;
}
