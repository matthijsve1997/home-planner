import type { Metadata } from "next";
import { KomtLater } from "@/components/schermen/meer";

export const metadata: Metadata = { title: "Opleverpunten" };

export default function Pagina() {
  return <KomtLater href="/opleverpunten" />;
}
