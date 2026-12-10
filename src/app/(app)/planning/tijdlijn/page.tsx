import type { Metadata } from "next";
import { Tijdlijn } from "@/components/schermen/tijdlijn";

export const metadata: Metadata = { title: "Tijdlijn" };

export default function Pagina() {
  return <Tijdlijn />;
}
