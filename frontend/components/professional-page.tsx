"use client";
import {skillGroups} from "@/lib/skills";
import Link from "next/link";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, ArrowRight, Search } from "lucide-react";
import { useProfile, useProfessional } from "./mode";

import type { Skill } from "@/lib/skills";

const pages = [
  ["about", "About me", "My background and education", "resume"],
  [
    "skills",
    "Skills",
    "Choose a skill to see an example.",
    "projects",
  ],
  [
    "projects",
    "Projects",
    "Choose a project to see how I built it.",
    "contact",
  ],
  [
    "experience",
    "Experience",
    "What I worked on.",
    "projects",
  ],
  [
    "services",
    "Services",
    "How I can help with your website or app.",
    "contact",
  ],
  ["ideas", "Ideas", "What I am exploring next.", "projects"],
  [
    "resume",
    "Resume",
    "My education and work so far.",
    "contact",
  ],
  [
    "contact",
    "Contact me",
    "Tell me about your project and how I can help.",
    "projects",
  ],
  [
    "privacy",
    "Privacy settings",
    "Choose how this website uses your data.",
    "about",
  ],
];
export function ModeLabel({
  plain,
  children,
}: {
  plain: string;
  children: ReactNode;
}) {
  return useProfessional() ? plain : children;
}
export function ProfessionalPage({
  section,
  detail,
  children,
  links = [],
  title,
  sample,
}: {
  section: string;
  detail?: string;
  children: ReactNode;
  links?: { href: string; label: string }[];
  title?: string;
  sample?: boolean;
}) {
  const professional = useProfessional();
  const {portrait:photo}=useProfile();
  if (!professional) return children;
  const [, label, description, next] =
    pages.find(([id]) => id === section) ?? pages[0];
  const destination = detail ? section : next;
  const portrait = section === "about" || section === "resume";
  return (
    <div className="folio" data-section={section} data-detail={!!detail}>
      <div className="folio-banner">
        <div className="folio-inner">
          <div className="folio-copy">
            <nav aria-label="Page location">
              <Link href="/">Home</Link>
              {detail && <><span>/</span><Link href={"/" + section}>{label}</Link></>}
            </nav>
            <h1>{detail || title || label}</h1>
            {!detail && <p>{description}</p>}
          </div>
          {portrait ? (
            <div className="folio-face">
              <Image loading="eager" src={photo?"/local-cover/"+photo:"/akash-portrait.png"} unoptimized fill sizes="260px" alt="" />
            </div>
          ) : (
            <span className="folio-mark" aria-hidden="true">
              AP
            </span>
          )}
        </div>
      </div>
      <nav className="folio-pages" aria-label="More pages">
        {pages.slice(4,7).map(([id,text])=><Link key={id} href={"/"+id} aria-current={section===id?"page":undefined}>{text}</Link>)}
      </nav>
      <div className="folio-body">
        {sample && section === "projects" && (
          <p className="folio-note">
            Sample projects use fictional clients and results.
          </p>
        )}
        {children}
        {section === "about" && (
          <div className="folio-social">
            {links.map((x) => (
              <a key={x.href} href={x.href}>
                {x.label}
                <ArrowUpRight size={17} />
              </a>
            ))}
          </div>
        )}
        <div className="folio-next">
          <Link href="/">Back to home</Link>
          <Link href={"/" + destination}>
            {detail
              ? "All " + label.toLowerCase()
              : pages.find(([id]) => id === destination)?.[1]}{" "}
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </div>
  );
}
export function SkillList({ skills }: { skills: Skill[] }) {
  const [query, setQuery] = useState("");
  const items = skills
    .filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="folio-skills">
      <div className="folio-search">
        <Search size={19} />
        <input
          type="search"
          aria-label="Search skills"
          placeholder="Search skills, e.g. React"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span role="status">
          {items.length} of {skills.length}
        </span>
      </div>
      {!items.length && (
        <p>
          No skills found.{" "}
          <button onClick={() => setQuery("")}>Clear search</button>
        </p>
      )}
      {Object.entries({...skillGroups, "Other tools":[]}).map(([title,names])=>{
        const members=items.filter(s=> title==="Other tools" ? !Object.values(skillGroups).flat().includes(s.name) : (names as string[]).includes(s.name));
        return members.length ? <section key={title}><h2>{title}</h2><div>{members.map(s=>
          <Link key={s.slug} href={"/skills/"+s.slug}>{s.name}<ArrowUpRight size={18}/></Link>
        )}</div></section> : null;
      })}
    </div>
  );
}
export function PublicFooter({ children }: { children: ReactNode }) {
  const {name}=useProfile();
  if (!useProfessional()) return children;
  return (
    <footer className="folio-foot">
      <Link href="/">{name}</Link>
      <Link href="/privacy">Privacy settings</Link>
    </footer>
  );
}
