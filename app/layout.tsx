import { headers } from "next/headers";
import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";

import { ExperienceProvider } from "@/components/providers/experience-provider";
import { siteConfig } from "@/data/portfolio";

import "@/styles/globals.css";
import "@/styles/portfolio.css";
import "@/styles/studio.css";
import "@/styles/professional.css";

const bootScript = `(function(){try{var d=document.documentElement;d.classList.add('js');var p=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||'';d.dataset.platform=/Mac|iPhone|iPad|iPod/i.test(p)?'mac':'pc';var s=localStorage.getItem('nexora-motion');var r=s?s==='off':window.matchMedia('(prefers-reduced-motion: reduce)').matches;if(r)d.classList.add('motion-off');}catch(e){}})();`;

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "Explore with me — Interactive 3D Portfolio",
    template: "%s · Explore with me",
  },
  description: siteConfig.description,
  applicationName: "Explore with me",
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  keywords: [
    "Explore with me",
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
    siteName: "Explore with me",
    title: "Explore with me — Akash Pandey",
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "Explore with me — Akash Pandey",
    description: siteConfig.description,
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
  themeColor: "#030507",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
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
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: bootScript }}
        />
        <ExperienceProvider>{children}</ExperienceProvider>
      </body>
    </html>
  );
}
