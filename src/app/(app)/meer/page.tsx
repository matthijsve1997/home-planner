import type { Metadata } from "next";
import { Meer } from "@/components/schermen/meer";

export const metadata: Metadata = { title: "Meer" };

export default function Pagina() {
  return <Meer />;
}
