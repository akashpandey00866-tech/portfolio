import { Clock, Mail, MapPin } from "lucide-react";

import { ContactForm } from "@/components/sections/contact-form";
import { CopyEmailButton } from "@/components/shared/copy-email-button";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { SocialIcon } from "@/components/shared/social-icon";
import { siteConfig } from "@/data/portfolio";

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative scroll-mt-24 py-24 sm:py-32"
    >
      <div className="pointer-events-auto mx-auto w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="glass-panel relative overflow-hidden rounded-[2rem] p-5 sm:p-8 lg:p-12">
            <div
              className="panel-grid pointer-events-none absolute inset-0 opacity-45"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -top-36 -left-24 size-[26rem] rounded-full bg-primary/10 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -right-24 -bottom-40 size-[28rem] rounded-full bg-accent/10 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col lg:col-span-5">
                <SectionHeading
                  index="05"
                  eyebrow="Open a channel"
                  titleId="contact-title"
                  title={
                    <>
                      Have a mission in mind?
                      <br />
                      <span className="text-gradient-warm">
                        Let&apos;s make it real.
                      </span>
                    </>
                  }
                  description="Tell me what you're building, where it's stuck and what success looks like. I read every message myself — no gatekeepers, no discovery-call maze."
                />

                <div className="mt-9 flex flex-col gap-3">
                  <div className="glass-subtle flex flex-col gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/25 bg-primary/[0.08] text-primary"
                        aria-hidden="true"
                      >
                        <Mail className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-mono text-[0.56rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                          Direct line
                        </p>
                        <a
                          href={`mailto:${siteConfig.email}`}
                          className="mt-0.5 block truncate text-sm font-semibold text-foreground transition-colors outline-none hover:text-primary focus-visible:text-primary"
                        >
                          {siteConfig.email}
                        </a>
                      </div>
                    </div>
                    <CopyEmailButton
                      email={siteConfig.email}
                      className="shrink-0 self-start sm:self-auto"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="glass-subtle flex items-start gap-3 rounded-2xl p-4">
                      <MapPin
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-[0.56rem] tracking-[0.18em] text-muted-foreground/60 uppercase">
                          Based in
                        </p>
                        <p className="mt-1 text-sm leading-snug text-foreground/85">
                          {siteConfig.location}
                          <br />
                          <span className="text-muted-foreground">
                            {siteConfig.timezone}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="glass-subtle flex items-start gap-3 rounded-2xl p-4">
                      <Clock
                        className="mt-0.5 size-4 shrink-0 text-primary"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="font-mono text-[0.56rem] tracking-[0.18em] text-muted-foreground/60 uppercase">
                          Response time
                        </p>
                        <p className="mt-1 text-sm leading-snug text-foreground/85">
                          1–2 working days
                          <br />
                          <span className="text-muted-foreground">
                            Usually much sooner
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
                  <span className="font-mono text-[0.6rem] tracking-[0.2em] text-muted-foreground/60 uppercase">
                    Find me in orbit
                  </span>
                  <span className="hidden h-px flex-1 bg-white/10 sm:block" aria-hidden="true" />
                  <div className="flex items-center gap-2.5">
                    {siteConfig.socials.map((social) => (
                      <a
                        key={social.kind}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${social.label} (opens in a new tab)`}
                        className="inline-flex size-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.035] text-muted-foreground transition-[color,border-color,background-color,transform] duration-300 outline-none hover:-translate-y-0.5 hover:border-primary/35 hover:bg-primary/[0.08] hover:text-primary focus-visible:ring-2 focus-visible:ring-primary/70"
                      >
                        <SocialIcon kind={social.kind} />
                      </a>
                    ))}
                  </div>
                </div>

                <div className="mt-8 inline-flex items-center gap-2.5 self-start rounded-full border border-emerald-300/20 bg-emerald-300/[0.05] px-3.5 py-2 font-mono text-[0.6rem] tracking-[0.14em] text-emerald-200/85 uppercase">
                  <span className="status-dot" aria-hidden="true" />
                  {siteConfig.availability}
                </div>
              </div>

              <Reveal delay={140} className="lg:col-span-7">
                <div className="rounded-[1.6rem] border border-white/[0.08] bg-[#060a16]/80 p-5 shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] sm:p-7">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-[0.6rem] tracking-[0.22em] text-primary/75 uppercase">
                        Transmission composer
                      </p>
                      <p className="mt-1.5 font-display text-lg font-semibold tracking-[-0.02em] text-foreground">
                        Draft your mission brief
                      </p>
                    </div>
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[0.56rem] tracking-[0.16em] text-muted-foreground/60 uppercase">
                      Zero data stored
                    </span>
                  </div>
                  <ContactForm />
                </div>
              </Reveal>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
