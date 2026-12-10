import type { Metadata } from "next";
import { Assistent } from "@/components/schermen/assistent";

export const metadata: Metadata = { title: "Assistent" };

export default function Pagina() {
  return <Assistent />;
}
