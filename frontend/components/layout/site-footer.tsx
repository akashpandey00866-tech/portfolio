import {Link2} from "lucide-react";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Mail } from "lucide-react";

import { Logo } from "@/components/shared/brand-mark";
import { SocialIcon } from "@/components/shared/social-icon";
import { navItems, siteConfig } from "@/data/portfolio";

export function SiteFooter({socials=siteConfig.socials,brand="Explore with me",name=siteConfig.name}:{socials?:{label:string;href:string;kind?:import("@/data/portfolio").SocialKind}[];brand?:string;name?:string}) {
  return (
    <footer className="pointer-events-auto relative z-10 mt-auto border-t border-white/[0.07] bg-[#04060d]/80 backdrop-blur-xl">
      <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.45fr_0.8fr_1fr] md:gap-12">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              {siteConfig.tagline}
              <small className="mt-3 block">Planet maps adapted from <a href="https://www.solarsystemscope.com/textures/" className="underline">Solar System Scope</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></small>
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              {socials.map((social) => (
                <a
                  key={social.href}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${social.label} (opens in a new tab)`}
                  className="inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-muted-foreground transition-[color,border-color,background-color,transform] duration-300 outline-none hover:-translate-y-0.5 hover:border-primary/35 hover:bg-primary/[0.07] hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/70"
                >
                  {social.kind?<SocialIcon kind={social.kind}/>:<Link2 size={16}/>}
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer">
            <p className="font-mono text-[0.62rem] font-medium tracking-[0.24em] text-primary/70 uppercase">
              Explore
            </p>
            <ul className="mt-5 space-y-3">
              {navItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground"
                  >
                    {item.label}
                    <ArrowUpRight
                      className="size-3 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-70"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-mono text-[0.62rem] font-medium tracking-[0.24em] text-primary/70 uppercase">
              Open a channel
            </p>
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              Have a product to launch, a prototype to rescue or a strange idea
              that needs a home? My inbox is open.
            </p>
            <Link
              href="/contact"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors outline-none hover:text-primary focus-visible:text-primary"
            >
              <Mail className="size-4 text-primary" aria-hidden="true" />
              Contact
            </Link>

          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-muted-foreground/75">
            © 2026 {brand}. Crafted by {name}. <Link href="/privacy">Privacy settings</Link>
          </p>
          <div className="flex shrink-0 items-center gap-5 text-xs">
            <span className="font-mono text-[0.6rem] tracking-[0.14em] text-muted-foreground/55 uppercase">
              Next.js · R3F · GLSL
            </span>
            <Link
              href="/"
              className="group inline-flex items-center gap-1.5 font-medium text-muted-foreground transition-colors outline-none hover:text-primary focus-visible:text-primary"
            >
              Back to orbit
              <ArrowUp
                className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
