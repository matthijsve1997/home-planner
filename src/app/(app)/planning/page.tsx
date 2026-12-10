import type { Metadata } from "next";
import { PlanningLijst } from "@/components/schermen/planning-lijst";

export const metadata: Metadata = { title: "Planning" };

export default function Pagina() {
  return <PlanningLijst />;
}
