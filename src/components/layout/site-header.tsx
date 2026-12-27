"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Search } from "lucide-react";

import { useExperience } from "@/components/providers/experience-provider";
import { Logo } from "@/components/shared/brand-mark";
import { MotionToggle } from "@/components/shared/motion-toggle";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { navItems, siteConfig } from "@/data/portfolio";
import { openCommandPalette } from "@/lib/command";
import { cn } from "@/lib/utils";

const SECTION_IDS = ["home", ...navItems.map((item) => item.id)];

function ShortcutHint() {
  return (
    <>
      <span className="platform-mod">⌘</span>
      <span className="platform-pc">Ctrl</span>
      <span>K</span>
    </>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { motionEnabled, toggleMotion } = useExperience();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const frameRef = useRef(0);

  useEffect(() => {
    const measure = () => {
      frameRef.current = 0;
      setScrolled(window.scrollY > 18);

      if (pathname !== "/") {
        setActiveSection("");
        return;
      }

      const probe = window.innerHeight * 0.42;
      let current = "";

      for (const id of SECTION_IDS) {
        const element = document.getElementById(id);
        if (!element) continue;
        const rect = element.getBoundingClientRect();
        if (rect.top <= probe && rect.bottom > probe) {
          current = id === "home" ? "" : id;
        }
      }

      setActiveSection(current);
    };

    const schedule = () => {
      if (!frameRef.current) {
        frameRef.current = window.requestAnimationFrame(measure);
      }
    };

    measure();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  const sectionHref = (id: string) =>
    pathname === "/" ? `#${id}` : `/#${id}`;
  const contactHref = pathname === "/" ? "#contact" : "/#contact";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5 sm:pt-4">
      <a
        href="#main-content"
        className="pointer-events-auto sr-only rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100]"
      >
        Skip to content
      </a>

      <div
        className={cn(
          "pointer-events-auto mx-auto flex h-14 w-full max-w-[82rem] items-center justify-between gap-3 rounded-full border px-3 transition-[background-color,border-color,box-shadow] duration-500 sm:px-4",
          scrolled
            ? "border-white/10 bg-[#060a17]/80 shadow-[0_24px_60px_-34px_rgba(0,0,0,0.95)] backdrop-blur-xl"
            : "border-transparent bg-transparent",
        )}
      >
        <Logo />

        <nav
          aria-label="Primary"
          className="hidden items-center gap-0.5 rounded-full border border-white/[0.07] bg-white/[0.025] p-1 lg:flex"
        >
          {navItems.map((item) => {
            const active =
              pathname === "/" && activeSection === item.id;

            return (
              <a
                key={item.id}
                href={sectionHref(item.id)}
                aria-current={active ? "location" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-[0.8rem] font-medium tracking-[-0.005em] transition-colors duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary/70",
                  active
                    ? "bg-primary/[0.1] text-foreground shadow-[inset_0_0_0_1px_rgba(99,230,255,0.22)]"
                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
                )}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <MotionToggle />

          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Open command deck"
            title="Open command deck"
            className="hidden h-9 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 text-xs text-muted-foreground transition-[color,border-color,background-color] duration-300 outline-none hover:border-primary/35 hover:bg-white/[0.07] hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/70 md:inline-flex"
          >
            <Search className="size-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">Quick jump</span>
            <kbd className="ml-0.5 inline-flex items-center gap-0.5 rounded-md border border-white/10 bg-black/25 px-1.5 py-0.5 font-mono text-[0.6rem] text-muted-foreground/80">
              <ShortcutHint />
            </kbd>
          </button>

          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Open command deck"
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-muted-foreground transition-colors outline-none hover:border-primary/35 hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary/70 md:hidden"
          >
            <Search className="size-3.5" aria-hidden="true" />
          </button>

          <Button asChild size="sm" className="hidden h-9 px-4 md:inline-flex">
            <a href={contactHref}>
              Let&apos;s talk
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-haspopup="dialog"
            className="inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-foreground transition-colors outline-none hover:border-primary/35 hover:bg-white/[0.07] focus-visible:ring-2 focus-visible:ring-primary/70 lg:hidden"
          >
            <Menu className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent
          showCloseButton
          className="max-h-[88vh] overflow-y-auto p-0 sm:max-w-md"
        >
          <DialogTitle className="sr-only">Site navigation</DialogTitle>
          <DialogDescription className="sr-only">
            Jump to a section of the portfolio or start a conversation.
          </DialogDescription>

          <div className="p-6 pt-7">
            <div className="flex items-center gap-2.5">
              <span className="status-dot" aria-hidden="true" />
              <p className="font-mono text-[0.62rem] tracking-[0.16em] text-emerald-200/80 uppercase">
                {siteConfig.availability}
              </p>
            </div>

            <p className="mt-7 font-mono text-[0.6rem] tracking-[0.24em] text-muted-foreground/65 uppercase">
              Navigate
            </p>
            <nav aria-label="Mobile" className="mt-2 flex flex-col">
              {navItems.map((item, index) => (
                <a
                  key={item.id}
                  href={sectionHref(item.id)}
                  onClick={() => setMobileOpen(false)}
                  aria-current={
                    pathname === "/" && activeSection === item.id
                      ? "location"
                      : undefined
                  }
                  className="group flex items-center justify-between border-b border-white/[0.07] py-3.5 font-display text-xl font-medium tracking-[-0.02em] text-foreground/90 transition-colors outline-none hover:text-primary focus-visible:text-primary"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="font-mono text-[0.62rem] tracking-[0.16em] text-primary/55">
                      0{index + 1}
                    </span>
                    {item.label}
                  </span>
                  <ArrowUpRight
                    className="size-4 text-muted-foreground/50 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </nav>

            <div className="mt-6 flex flex-col gap-2.5">
              <Button asChild size="lg" className="w-full">
                <a href={contactHref} onClick={() => setMobileOpen(false)}>
                  Start a conversation
                  <ArrowUpRight aria-hidden="true" />
                </a>
              </Button>
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setMobileOpen(false);
                    window.setTimeout(openCommandPalette, 140);
                  }}
                >
                  <Search aria-hidden="true" />
                  Quick jump
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={toggleMotion}
                  aria-pressed={motionEnabled}
                >
                  Motion: {motionEnabled ? "on" : "off"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}
