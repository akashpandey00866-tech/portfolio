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
  const { projects, sample } = await catalog();
  return (
    <Mode>
      <CosmicBackdrop />
      <ScrollProgress />

      <SiteHeader />
      <main
        id="main-content"
        className="layout-main relative z-10 flex flex-1 flex-col"
      >
        {sample && (
          <p className="sample">
            Concept portfolio · Projects, clients and results are fictional
            examples
          </p>
        )}
        {children}
      </main>
      <SiteFooter /><Analytics/>
      <CommandPalette projects={projects} />
    </Mode>
  );
}
