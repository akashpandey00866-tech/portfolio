import Link from "next/link";
import { Menu } from "./studio-widgets";
import { Sidebar, adminLinks } from "./sidebar";
export function StudioNav({ active }: { active: string }) {
  return (
    <aside>
      <Link href="/admin" className="studio-brand">
        <span aria-hidden="true">{"///"}</span>Portfolio Studio
      </Link>
      <Menu
        active={
          adminLinks.find((l) => l.href === "/admin/" + active)?.label ??
          "Overview"
        }
        links={adminLinks.map((l) => [l.label, l.href])}
      />
      <Sidebar active={active} />
    </aside>
  );
}
