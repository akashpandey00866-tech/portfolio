"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Asterisk,

  Layers,
  BriefcaseBusiness,
} from "lucide-react";
import { siteConfig, type Project } from "@/data/portfolio";
import { useProfessional,useProfile } from "./mode";

export function HomeProfile({
  children,
  socials=siteConfig.socials,
  name,
  intro,
  projects,
  sample,
}: {
  children: React.ReactNode;
  socials?:{label:string;href:string}[];
  name?: string;
  intro?: string;
  projects: Pick<Project, "slug" | "title" | "category" | "cover" | "stack">[];
  sample: boolean;
}) {
  const profile=useProfile();
  const photo=profile.portrait?"/local-cover/"+profile.portrait:"/akash-portrait.png";
  const professional = useProfessional();
  if (!professional) return children;
  const fullName = name?.trim() || siteConfig.name;
  const first = fullName.split(/\s+/)[0];
  const featured = projects[0];
  const bio = intro
    ?.replace(/Choose a planet to explore my work\.?/i, "")
    .trim();
  return (
    <div className="pro-profile">
      <section id="home" aria-labelledby="hero-title">
        <div className="pro-guides" aria-hidden="true">
          {[0, 1, 2, 3].map((n) => (
            <i key={n} />
          ))}
        </div>
        <div className="pro-mark" style={profile.brand.length>15?{fontSize:(146/profile.brand.length)+"vw"}:undefined} aria-hidden="true">{profile.brand}
        </div>
        <div className="pro-photo">
          <Image
            src={photo} unoptimized
            alt=""
            fill
            loading="eager"
            sizes="(max-width:760px) 100vw, 65vw"
          />
        </div>
        <div className="pro-intro">
          <p>{profile.pitch}</p>
          <Link href="/projects">
            View projects <ArrowUpRight size={16} />
          </Link>
        </div>
        {featured && (
          <Link className="pro-feature" href={`/projects/${featured.slug}`}>
            <div>
              <Image
                src={featured.cover}
                alt=""
                fill
                unoptimized
                className="object-cover"
              />
            </div>
            <span>
              <Asterisk size={18} />
              {featured.title}
              <ArrowUpRight size={16} />
            </span>
          </Link>
        )}
        <div className="pro-sign">
          <span>{profile.role}</span>
          <h1 id="hero-title" aria-label={fullName}>
            {first}
          </h1>
        </div>
        <Link className="pro-talk" href="/contact">
          <Image src={photo} unoptimized width={60} height={70} alt="" />
          <span>
            Get in touch<strong>{fullName}</strong>
          </span>
          <ArrowUpRight size={22} />
        </Link>
      </section>
      <div className="pro-meta">
        <span>
          <MapPin size={15} />
          {profile.location}
        </span>
        {socials.map((s) => (
          <a key={s.href} href={s.href}>
            {s.label}
            <ArrowUpRight size={14} />
          </a>
        ))}
        <Link href="/resume">
          Resume <ArrowUpRight size={14} />
        </Link>
      </div>

      <section className="pro-about" aria-labelledby="pro-about-title">
        <div>

          <h2 id="pro-about-title">About me</h2>
          <p>
            {bio ||
              "I am a second-year B.Tech student at AKTU."}
          </p>
          <Link href="/about">
            More about me <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="pro-links">
          <Link href="/skills">
            <Layers />
            Technical skills
            <ArrowUpRight />
          </Link>
          <Link href="/experience">
            <BriefcaseBusiness />
            Experience
            <ArrowUpRight />
          </Link>

        </div>
      </section>
      {projects.length > 1 && (
        <section className="pro-work" aria-labelledby="work-title">
          <div className="pro-heading">
            <h2 id="work-title">More projects</h2>
            <Link href="/projects">
              View all <ArrowRight size={16} />
            </Link>
          </div>
          {sample && <p>Sample projects · Clients and results are fictional</p>}
          <div className="pro-grid">
            {projects.slice(1).map((p) => (
              <Link key={p.slug} href={`/projects/${p.slug}`}>
                <div>
                  <Image
                    src={p.cover}
                    alt=""
                    unoptimized
                    fill
                    sizes="(max-width: 720px) 100vw, 400px"
                    className="object-cover"
                  />
                </div>
                <small>{p.category}</small>
                <h3>
                  {p.title}
                  <ArrowUpRight size={21} />
                </h3>
                <p>{p.stack.slice(0, 3).join(" · ")}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
