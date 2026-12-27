import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";

import { CommandPalette } from "@/components/layout/command-palette";
import { CosmicBackdrop } from "@/components/layout/cosmic-backdrop";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ExperienceProvider } from "@/components/providers/experience-provider";
import { UniverseCanvas } from "@/components/three/UniverseCanvas";
import { siteConfig } from "@/data/portfolio";

import "@/styles/globals.css";

const bootScript = `(function(){try{var d=document.documentElement;d.classList.add('js');var p=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'';d.dataset.platform=/Mac|iPhone|iPad|iPod/i.test(p)?'mac':'pc';var s=localStorage.getItem('nexora-motion');var r=s?s==='off':window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(r)d.classList.add('motion-off');}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "NEXORA UNIVERSE — Aarav Mehta · Interactive 3D Portfolio",
    template: "%s · NEXORA UNIVERSE",
  },
  description: siteConfig.description,
  applicationName: "NEXORA UNIVERSE",
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  keywords: [
    "Aarav Mehta",
    "NEXORA UNIVERSE",
    "creative technologist",
    "full-stack engineer",
    "3D portfolio",
    "React Three Fiber",
    "WebGL",
    "Next.js developer",
    "interactive portfolio",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "NEXORA UNIVERSE",
    title: "NEXORA UNIVERSE — Explore My Universe of Innovation.",
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "NEXORA UNIVERSE — Explore My Universe of Innovation.",
    description: siteConfig.description,
    creator: "@aaravmehta",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "technology",
};

export const viewport: Viewport = {
  themeColor: "#05060d",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  preload("/fonts/manrope-latin-var.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });
  preload("/fonts/space-grotesk-latin-var.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className="h-full"
    >
      <body className="flex min-h-full flex-col">
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <ExperienceProvider>
          <CosmicBackdrop />
          <ScrollProgress />
          <UniverseCanvas />
          <SiteHeader />
          <main
            id="main-content"
            className="layout-main relative z-10 flex flex-1 flex-col"
          >
            {children}
          </main>
          <SiteFooter />
          <CommandPalette />
        </ExperienceProvider>
      </body>
    </html>
  );
}
