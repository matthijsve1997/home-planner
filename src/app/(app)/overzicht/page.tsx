import type { Metadata } from "next";
import { Overzicht } from "@/components/schermen/overzicht";

export const metadata: Metadata = { title: "Overzicht" };

export default function Pagina() {
  return <Overzicht />;
}
