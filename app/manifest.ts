import type { MetadataRoute } from "next";

import { siteConfig } from "@/data/portfolio";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NEXORA UNIVERSE — Aarav Mehta",
    short_name: "NEXORA",
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#05060d",
    theme_color: "#05060d",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
