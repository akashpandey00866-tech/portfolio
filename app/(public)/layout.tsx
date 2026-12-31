import {PublicRefresh} from "@/components/public-refresh";
import {PublicFooter} from "@/components/professional-page";
import { PublicFlights } from "@/components/sections/contact-flight";
import {Analytics} from "@/components/analytics"
import { CommandPalette } from "@/components/layout/command-palette";
import { CosmicBackdrop } from "@/components/layout/cosmic-backdrop";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { catalog } from "@/lib/catalog";
import { Mode } from "@/components/mode";
export const dynamic = "force-dynamic";
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { projects, sample, content } = await catalog();
  return (
    <Mode identity={content.home?.[0]?.identity} name={content.home?.[0]?.title}>
      <PublicRefresh/><PublicFlights />
      <CosmicBackdrop />
      <ScrollProgress />

      <SiteHeader />
      <main
        id="main-content"
        className="layout-main relative z-10 flex flex-1 flex-col"
      >
        {sample && (
          <p className="sample">
            Sample projects · Clients and results are fictional
          </p>
        )}
        {children}
      </main>
      <PublicFooter><SiteFooter socials={content.socials?.map(s=>({label:s.title,href:s.url!})).filter(s=>s.href)} brand={content.home?.[0]?.identity?.brand} name={content.home?.[0]?.title}/></PublicFooter><Analytics/>
      <CommandPalette projects={projects} />
    </Mode>
  );
}
