import type { Metadata } from "next";
import { Agenda } from "@/components/schermen/agenda";

export const metadata: Metadata = { title: "Agenda" };

export default function Pagina() {
  return <Agenda />;
}
