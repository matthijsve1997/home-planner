import type { Metadata } from "next";
import { Ruimtes } from "@/components/schermen/ruimtes";

export const metadata: Metadata = { title: "Ruimtes" };

export default function Pagina() {
  return <Ruimtes />;
}
