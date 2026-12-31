import { publicConfig } from "../config/public.ts";
export type SocialKind = "github" | "linkedin" | "x";

export interface SocialLink {
  label: string;
  href: string;
  kind: SocialKind;
}

export interface NavItem {
  label: string;
  href: string;
  id: string;
}

export interface SkillDomain {
  id: string;
  index: string;
  label: string;
  title: string;
  tagline: string;
  summary: string;
  tools: string[];
  signals: string[];
  proof: string;
  accent: string;
}

export interface ProjectApproachStep {
  title: string;
  detail: string;
}

export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ProjectLink {
  label: string;
  href: string;
  kind: "live" | "code";
}

export type ProjectCategory = string;

export interface Project {
  hidden?: boolean;
  id?: string;
  featured?: boolean;
  planet?: import("@/lib/planet").Planet;
  diagram?: string[][];
  seo?: string;
  media?: string[];
  slug: string;
  title: string;
  category: ProjectCategory;
  year: string;
  tagline: string;
  summary: string;
  role: string;
  timeline: string;
  team: string;
  cover: string;
  accent: string;
  accentSoft: string;
  stack: string[];
  overview: string[];
  challenge: string;
  approach: ProjectApproachStep[];
  outcome: string;
  metrics: ProjectMetric[];
  highlights: string[];
  reflection: string;
  links: ProjectLink[];
  problem?: string;
  solution?: string;
  approachSummary?: string;
  process?: string;
  challengeSolution?: string;
  dbArchitecture?: string;
  futureImprovements?: string;
  videoUrl?: string;
  relatedSlugs?: string[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export const siteConfig = {
  name: "Akash Pandey",
  shortName: "Explore",
  initials: "AP",
  brand: "Explore with me",
  shortBrand: "Explore",
  role: "Second-year B.Tech student at AKTU",
  tagline: "See what I’ve built and how it works.",
  email: "",
  location: "Ghaziabad, India",
  timezone: "",
  availability: "My portfolio",
  responseTime: "",
  url: publicConfig.siteUrl,
  description: "Akash Pandey’s software projects and case studies. Second-year B.Tech student at AKTU, based in Ghaziabad.",
  socials: [
    { kind: "github", label: "GitHub", href: "https://github.com/akashpandey00866-tech" },
    { kind: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/akash-pandey-b6a809380" },
  ] as SocialLink[],
};
export const navItems: NavItem[] = [
  { label: "About", href: "/about", id: "about" },
  { label: "Skills", href: "/skills", id: "expertise" },
  { label: "Projects", href: "/projects", id: "missions" },
  { label: "Experience", href: "/experience", id: "journey" },
  { label: "Contact", href: "/contact", id: "contact" },
];

export const heroStats = [
  { value: "08", label: "Sections" },
  { value: "02", label: "Ways to browse" },
];
// Fictional example content only.
export const principles = [
  {
    index: "01",
    title: "Clarity before cleverness",
    detail:
      "The best interaction is the one a first-time visitor understands without a manual. I earn the right to add complexity by making the simple path excellent first.",
  },
  {
    index: "02",
    title: "Motion with meaning",
    detail:
      "Every transition should explain where something came from or where it is going. If an animation only decorates, it gets cut — or replaced with something that communicates.",
  },
  {
    index: "03",
    title: "Fast is a form of respect",
    detail:
      "Performance is part of the interface. Budgets, fallbacks and graceful degradation are designed in from day one, not patched in after launch.",
  },
  {
    index: "04",
    title: "Accessible by default",
    detail:
      "Keyboard paths, contrast, reduced motion and semantic structure are acceptance criteria. A universe is only impressive if everyone can explore it.",
  },
];

export const orbitFacts = [
  { label: "Based in", value: "Bengaluru, India · IST (UTC+5:30)" },
  { label: "Focus", value: "Immersive product engineering" },
  { label: "Currently learning", value: "WebGPU compute shaders" },
  { label: "Off-screen", value: "Astrophotography, filter coffee, long runs" },
];

export const skillDomains: SkillDomain[] = [
  {
    id: "interface",
    index: "01",
    label: "Interface",
    title: "Interface engineering",
    tagline: "Fast, accessible products that feel obvious to use.",
    summary:
      "I turn ambiguous product requirements into resilient interfaces: typed component systems, generous state handling, and performance budgets that survive real networks and real devices.",
    tools: [
      "React 19",
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "shadcn/ui",
      "Radix UI",
      "WCAG 2.2",
      "Playwright",
    ],
    signals: [
      "Design systems and typed component libraries",
      "Core Web Vitals and performance budgets",
      "WCAG 2.2 audits with keyboard-first flows",
    ],
    proof: "Lighthouse 95+ is the starting line, not the finish.",
    accent: "#5fe4ff",
  },
  {
    id: "immersive",
    index: "02",
    label: "Immersive",
    title: "Immersive & 3D",
    tagline: "Spatial experiences that load fast and make sense.",
    summary:
      "From shader-driven product configurators to data constellations, I build real-time 3D that earns its place: clear interaction models, honest performance tiers and an escape hatch for every device.",
    tools: [
      "Three.js",
      "React Three Fiber",
      "Drei",
      "GLSL",
      "WebGL2",
      "Postprocessing",
      "Web Audio API",
      "Blender",
    ],
    signals: [
      "WebGL scenes, data constellations and configurators",
      "Custom GLSL materials and postprocessing",
      "Adaptive quality tiers with graceful fallbacks",
    ],
    proof: "60 fps is the target; a graceful fallback is the requirement.",
    accent: "#9b8cff",
  },
  {
    id: "systems",
    index: "03",
    label: "Systems",
    title: "Product systems",
    tagline: "The unglamorous plumbing behind a smooth experience.",
    summary:
      "I design APIs, data models and background workflows that stay understandable as products grow — favouring boring, observable infrastructure over clever architecture.",
    tools: [
      "Node.js",
      "TypeScript",
      "PostgreSQL",
      "Redis",
      "tRPC",
      "REST",
      "Python",
      "Docker",
    ],
    signals: [
      "API design and end-to-end typed contracts",
      "Event-driven workflows, queues and retries",
      "Observability that makes incidents calmer",
    ],
    proof: "Boring infrastructure is a feature. Predictable beats impressive.",
    accent: "#5ff0c2",
  },
  {
    id: "delivery",
    index: "04",
    label: "Delivery",
    title: "Craft & delivery",
    tagline: "From first sketch to a launch you can sleep through.",
    summary:
      "Good outcomes come from tight loops: prototype, measure, refine. I bring design critique, testing, observability and clear writing to the messy middle where most projects lose momentum.",
    tools: [
      "Design systems",
      "Performance audits",
      "Vitest",
      "CI / CD",
      "Observability",
      "Technical writing",
      "Mentoring",
      "Figma",
    ],
    signals: [
      "Architecture spikes and clickable prototypes",
      "Test strategy, CI pipelines and release plans",
      "Design critiques and clear technical writing",
    ],
    proof: "Ship the smallest complete thing. Then make it inevitable.",
    accent: "#ffc86b",
  },
];

export const projectCategories = ["All", "Web Apps"];
export const projects: Project[] = [
  {
    "year": "",
    "role": "Developer",
    "timeline": "",
    "team": "",
    "category": "Web Apps",
    "featured": true,
    "metrics": [],
    "reflection": "",
    "highlights": [],
    "accent": "#ff7548",
    "accentSoft": "#ffb298",
    "slug": "school-portal",
    "title": "School Portal",
    "cover": "/images/school-portal.svg",
    "tagline": "School records and exam results",
    "summary": "Teachers enter marks and publish results. Students can check their results online.",
    "stack": [
      "React.js",
      "Tailwind CSS",
      "Node.js",
      "Express.js",
      "Firebase",
      "Cloud Firestore",
      "Razorpay",
      "Vite"
    ],
    "overview": [
      "I wanted teachers and students to use the same site, with different tools for each role."
    ],
    "challenge": "Teachers need to update marks, while students should only see published results.",
    "approach": [
      {
        "title": "Build the screens",
        "detail": "I used React and Tailwind CSS to build separate screens for teachers and students."
      },
      {
        "title": "Save marks",
        "detail": "The forms send marks to a Node.js and Express server. It checks access and saves the records in Firebase Cloud Firestore."
      },
      {
        "title": "Publish results",
        "detail": "Teachers review marks before publishing. Students can then look up their results."
      }
    ],
    "outcome": "Teachers can update a record without sending out a new spreadsheet.",
    "links": [
      {
        "label": "View code on GitHub",
        "kind": "code",
        "href": "https://github.com/akashpandey00866-tech/schoolportal"
      },
      {
        "label": "Open School Portal",
        "href": "https://schoolportal-three.vercel.app/",
        "kind": "live"
      }
    ]
  },
  {
    "year": "",
    "role": "Developer",
    "timeline": "",
    "team": "",
    "category": "Web Apps",
    "featured": true,
    "metrics": [],
    "reflection": "",
    "highlights": [],
    "accent": "#ff7548",
    "accentSoft": "#ffb298",
    "slug": "lost-and-found",
    "title": "Campus Lost and Found",
    "cover": "/images/lost-and-found.svg",
    "tagline": "Find missing items on campus",
    "summary": "Students can report a lost or found item, search other reports and mark an item as returned.",
    "stack": [
      "React.js",
      "Node.js",
      "MongoDB",
      "Express.js",
      "Mongoose",
      "Vite",
      "CSS",
      "Render"
    ],
    "overview": [
      "A missing ID card can be hard to find in a busy group chat. I built one place to search campus reports."
    ],
    "challenge": "Students need to know which reports are still open and which items have already gone back to their owners.",
    "approach": [
      {
        "title": "Report an item",
        "detail": "I built a React form for the item name, category, date and location. The student chooses Lost or Found."
      },
      {
        "title": "Search reports",
        "detail": "I built an Express API with Node.js. It uses Mongoose to save reports in MongoDB and filter them by category, type or status."
      },
      {
        "title": "Track returns",
        "detail": "Each report starts as Open. When someone claims the item, the status can change to Claimed and then Returned."
      },
      {
        "title": "Put it online",
        "detail": "I deployed the React site and the API as separate services on Render."
      }
    ],
    "outcome": "The dashboard shows how many items are still missing and how many have been returned.",
    "links": [
      {
        "label": "View code on GitHub",
        "kind": "code",
        "href": "https://github.com/akashpandey00866-tech/fsd3-mt2"
      },
      {
        "label": "Open Lost and Found",
        "href": "https://fsd3-mt2-frontend-7p9w.onrender.com",
        "kind": "live"
      }
    ]
  }
];

export const experience: ExperienceItem[] = [
  {
    period: "2023 — Present",
    role: "Independent creative technologist",
    company: "Nexora Studio",
    location: "Remote · Worldwide",
    summary:
      "Partnering with product teams to design and build immersive, high-performance web products from first prototype to launch.",
    highlights: [
      "Shipped 9 client products spanning commerce, analytics and creative tooling",
      "Built a reusable R3F interaction kit that cut immersive feature estimates by roughly a third",
      "Embedded with product teams as a hands-on engineer, design critic and performance lead",
    ],
    stack: ["Next.js", "React Three Fiber", "TypeScript", "GLSL", "Node.js"],
  },
  {
    period: "2021 — 2023",
    role: "Senior frontend engineer",
    company: "Northstar Labs",
    location: "Bengaluru, India",
    summary:
      "Owned the frontend platform for a B2B analytics suite used by operations teams in 11 countries.",
    highlights: [
      "Led migration to a typed design system adopted by four product squads",
      "Cut initial bundle size by 46% and improved p75 LCP from 3.8 s to 1.9 s",
      "Mentored three engineers and introduced accessibility checks into every pull request",
    ],
    stack: ["React", "TypeScript", "Next.js", "GraphQL", "Storybook"],
  },
  {
    period: "2019 — 2021",
    role: "Full-stack developer",
    company: "Polaris Digital",
    location: "Pune, India",
    summary:
      "Built customer-facing portals and internal tools for early-stage startups as part of a small cross-functional studio.",
    highlights: [
      "Delivered six greenfield products across fintech, logistics and education",
      "Introduced end-to-end testing and preview deployments to the studio workflow",
      "Worked directly with founders to turn rough briefs into shippable roadmaps",
    ],
    stack: ["React", "Node.js", "PostgreSQL", "Redis", "Docker"],
  },
];

export const credentials = [
  { label: "Education", value: "B.E. Computer Science · 2019" },
  {
    label: "Certification",
    value: "AWS Certified Solutions Architect – Associate",
  },
  { label: "Community", value: "Mentor at ADPList · Open-source maintainer" },
];

export const projectTypes = [
  "Web application",
  "3D / immersive experience",
  "Design system or frontend rescue",
  "AI-powered product",
  "Something else",
];

export const budgetRanges = [
  "Just exploring",
  "Under $5k",
  "$5k – $15k",
  "$15k – $40k",
  "$40k+",
];

export function getProjectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string) {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) return { previous: null, next: null };
  return {
    previous: index > 0 ? projects[index - 1] : projects[projects.length - 1],
    next: index < projects.length - 1 ? projects[index + 1] : projects[0],
  };
}
