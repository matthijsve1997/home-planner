import type { Metadata } from "next";
import { KomtLater } from "@/components/schermen/meer";

export const metadata: Metadata = { title: "Archief" };

export default function Pagina() {
  return <KomtLater href="/archief" />;
}
