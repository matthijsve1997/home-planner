import type { Metadata } from "next";
import { Instellingen } from "@/components/schermen/instellingen";

export const metadata: Metadata = { title: "Instellingen" };

export default function Pagina() {
  return <Instellingen />;
}
