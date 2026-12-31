import Link from "next/link";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  FolderOpen,
  Tags,
  CodeXml,
  Orbit,
  Images,
  UserRound,
  Briefcase,
  Layers,
  Inbox,
  FileText,
  Search,
  Settings,
  Lock,
  History,
} from "lucide-react";
const groups = [
  [
    "Workspace",
    ["", "Overview", LayoutDashboard],
    ["analytics", "Analytics", ChartNoAxesCombined],
    ["inquiries", "Inbox", Inbox],
  ],
  [
    "Portfolio",
    ["home", "Home & links", UserRound],
    ["projects", "Projects", FolderOpen],
    ["categories", "Categories", Tags],
    ["skills", "Skills", CodeXml],
    ["universe", "Planet editor", Orbit],
    ["moons", "Planet moons", Orbit],
    ["media", "Media", Images],
    ["profile", "Profile", UserRound],
    ["experience", "Experience", Briefcase],
    ["services", "Services", Layers],
    ["resume", "Resume", FileText],
  ],
  [
    "Administration",
    ["seo", "Search settings", Search],
    ["settings", "Site settings", Settings],
    ["account", "Account", Lock],
    ["activity", "Activity", History],
  ],
] as const;
export const adminLinks = groups.flatMap(([, ...items]) =>
  items.map(([slug, label]) => ({
    label,
    href: "/admin" + (slug ? "/" + slug : ""),
  })),
);
export function Sidebar({ active = "" }: { active?: string }) {
  return (
    <nav aria-label="Administration">
      {groups.map(([name, ...items]) => (
        <div key={name}>
          <small>{name}</small>
          {items.map(([slug, title, Icon]) => (
            <Link
              key={slug}
              aria-current={active === slug ? "page" : undefined}
              href={"/admin" + (slug ? "/" + slug : "")}
            >
              <Icon size={17} aria-hidden />
              {title}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
