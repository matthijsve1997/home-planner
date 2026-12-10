import type { MetadataRoute } from "next";
import { app } from "@/lib/teksten";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: app.naam,
    short_name: "Ons huis",
    description: app.omschrijving,
    lang: "nl",
    start_url: "/overzicht",
    scope: "/",
    display: "standalone",
    orientation: "any",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
