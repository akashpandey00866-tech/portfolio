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

export type ProjectCategory =
  | "3D & WebGL"
  | "Web Apps"
  | "AI & Tools"
  | "Open Source";

export interface Project {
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
  name: "Aarav Mehta",
  shortName: "Aarav",
  initials: "AM",
  brand: "NEXORA UNIVERSE",
  shortBrand: "NEXORA",
  role: "Full-stack engineer & creative technologist",
  tagline: "Explore My Universe of Innovation.",
  email: "hello@nexora.dev",
  location: "Bengaluru, India",
  timezone: "IST · UTC+5:30",
  availability: "Open for select missions · 2027",
  responseTime: "Usually replies within 2 working days",
  url: "https://nexora-universe.vercel.app",
  description:
    "NEXORA UNIVERSE is the interactive 3D portfolio of Aarav Mehta — a full-stack engineer and creative technologist turning ambitious ideas into fast, accessible, spatial products.",
  socials: [
    { label: "GitHub", href: "https://github.com/aaravmehta", kind: "github" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/aaravmehta/",
      kind: "linkedin",
    },
    { label: "X", href: "https://x.com/aaravmehta", kind: "x" },
  ] satisfies SocialLink[],
} as const;

export const navItems: NavItem[] = [
  { label: "Mission log", href: "/#about", id: "about" },
  { label: "Expertise", href: "/#expertise", id: "expertise" },
  { label: "Missions", href: "/#missions", id: "missions" },
  { label: "Flight path", href: "/#journey", id: "journey" },
  { label: "Contact", href: "/#contact", id: "contact" },
];

export const heroStats = [
  { value: "7+", label: "Years shipping for the web" },
  { value: "24", label: "Products launched" },
  { value: "6", label: "Open-source tools" },
  { value: "11", label: "Countries collaborated with" },
];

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

export const projectCategories: Array<"All" | ProjectCategory> = [
  "All",
  "3D & WebGL",
  "Web Apps",
  "AI & Tools",
  "Open Source",
];

export const projects: Project[] = [
  {
    slug: "aether-studio",
    title: "Aether Studio",
    category: "3D & WebGL",
    year: "2026",
    tagline:
      "A browser-native 3D design canvas for teams that think in space.",
    summary:
      "A real-time scene editor that turns rough spatial ideas into shareable, production-ready prototypes — no installs and no GPU workstation required.",
    role: "Product engineer & 3D lead",
    timeline: "14 weeks",
    team: "Solo build, 2 design partners",
    cover: "/images/projects/aether-studio.svg",
    accent: "#5fe4ff",
    accentSoft: "#8c7bff",
    stack: [
      "Next.js",
      "React Three Fiber",
      "Three.js",
      "GLSL",
      "Zustand",
      "TypeScript",
    ],
    overview: [
      "Product teams often sketch spatial concepts in slides, then wait days for a specialist to block them out in a desktop tool. Aether closes that gap: a browser-native canvas where non-specialists can compose scenes, test lighting and share a live link in minutes.",
      "The brief was simple and brutal: it had to feel immediate on a mid-range laptop while still giving designers real control over geometry, materials, camera and mood.",
    ],
    challenge:
      "Making a real-time 3D editor feel instant on hardware that was never built for it — and keeping the interface approachable for people who have never opened Blender.",
    approach: [
      {
        title: "A frame budget as a design constraint",
        detail:
          "Every feature was scoped against a 16.6 ms frame budget. Instanced geometry, capped device pixel ratio and on-demand rendering keep the viewport responsive while the editing chrome stays at a steady 60 fps.",
      },
      {
        title: "Editing that feels like touching the scene",
        detail:
          "Direct manipulation gizmos, grid snapping and a spatial undo stack make placement predictable. Contextual shortcuts appear only when they are relevant, so the canvas stays quiet.",
      },
      {
        title: "Publish without leaving the room",
        detail:
          "A scene is serialised into a compact scene graph and published as a read-only link. Reviewers get a fast viewer with saved camera angles and a guided walkthrough, even on a phone.",
      },
    ],
    outcome:
      "Aether now runs internal concept reviews for two product studios. What used to be a multi-day blockout hand-off becomes a shared link created in under an hour, with enough fidelity to align stakeholders before anyone opens a desktop tool.",
    metrics: [
      { value: "60 fps", label: "Viewport target held on mid-tier laptops" },
      { value: "16 ms", label: "Frame budget used to scope every feature" },
      { value: "3×", label: "Faster concept reviews in design partner trials" },
    ],
    highlights: [
      "Custom WebGL2 scene layer with instancing and a strict 12 MB scene ceiling",
      "Spatial undo/redo and keyboard-first transform controls",
      "Read-only share viewer with guided camera bookmarks",
    ],
    reflection:
      "Performance is a feature, not a phase. The first prototype ran at 22 fps and felt like a demo; the version people loved only arrived when we treated every millisecond as part of the experience.",
    links: [],
  },
  {
    slug: "lumen-commerce",
    title: "Lumen Commerce",
    category: "Web Apps",
    year: "2025",
    tagline:
      "A headless storefront where every product can be configured, rotated and understood in 3D.",
    summary:
      "A fast, editorial commerce experience for a modern furniture label, pairing a 3D configurator with a checkout that never loses its footing.",
    role: "Frontend architect",
    timeline: "9 weeks",
    team: "4 engineers, 1 designer",
    cover: "/images/projects/lumen-commerce.svg",
    accent: "#ffc86b",
    accentSoft: "#ff7b9c",
    stack: [
      "Next.js",
      "React Three Fiber",
      "Drei",
      "Shopify Storefront API",
      "Tailwind CSS",
      "TypeScript",
    ],
    overview: [
      "Lumen is a headless storefront for a made-to-order furniture label. Shoppers can change fabric, legs and dimensions in real time, see the piece in their space through AR on supported phones, and check out without ever leaving the product story.",
      "The brand wanted the site to feel like a well-lit showroom, not a catalogue. That meant giving 3D room to breathe while holding the line on Core Web Vitals for shoppers on modest connections.",
    ],
    challenge:
      "Letting shoppers customise materials and dimensions in real time without turning every product page into a loading screen.",
    approach: [
      {
        title: "Progressive 3D",
        detail:
          "Each product page loads a poster first and only mounts the configurator when it scrolls into view or the shopper shows intent. Models stream in as compressed glTF assets, with a lightweight fallback for low-power devices.",
      },
      {
        title: "One source of truth for variants",
        detail:
          "Configurator state maps directly to cart line-item attributes, so a chosen fabric or finish survives refreshes, deep links and checkout without duplicate logic.",
      },
      {
        title: "Performance as brand",
        detail:
          "Streaming server components, responsive art direction, route prefetching and an edge-cached catalogue keep navigation close to instant on 4G.",
      },
    ],
    outcome:
      "The storefront launched with a median LCP of 1.2 seconds on 4G and a 98 mobile Lighthouse score. In prototype testing, the configurator lifted add-to-cart intent by 34% against a static image gallery because shoppers could answer fit and finish questions on the page.",
    metrics: [
      { value: "1.2 s", label: "Largest Contentful Paint on 4G" },
      { value: "+34%", label: "Add-to-cart intent in prototype testing" },
      { value: "98", label: "Mobile Lighthouse performance score" },
    ],
    highlights: [
      "Lazy-mounted configurator with intent detection and a static fallback",
      "Deep-linkable configurations that map cleanly to cart attributes",
      "Mobile AR preview on supported devices, with a photo-mode fallback",
    ],
    reflection:
      "A configurator should answer a question, not show off. The best-performing version of Lumen did less on first load — and loaded the spectacle only when the shopper asked for it.",
    links: [],
  },
  {
    slug: "orbit-analytics",
    title: "Orbit Analytics",
    category: "Web Apps",
    year: "2025",
    tagline: "Edge telemetry that reads like a living star map.",
    summary:
      "An observability workspace that turns millions of service events into a calm, explorable map of system health.",
    role: "Founding product engineer",
    timeline: "16 weeks",
    team: "3 engineers, 1 designer",
    cover: "/images/projects/orbit-analytics.svg",
    accent: "#8f9bff",
    accentSoft: "#5fe4ff",
    stack: [
      "Next.js",
      "TypeScript",
      "tRPC",
      "ClickHouse",
      "Redis",
      "WebSockets",
    ],
    overview: [
      "Orbit is an observability workspace for teams running services at the edge. Instead of another wall of charts, it lays out services as a navigable map of nodes and connections, sized by traffic and coloured by health.",
      "On-call engineers can start at the system view, drill into a single service, and follow a slow request across regions and queues without losing the thread of the incident.",
    ],
    challenge:
      "Replacing dense dashboards with something an on-call engineer can parse in seconds, without hiding the raw events when the investigation gets serious.",
    approach: [
      {
        title: "A map, not a wall of charts",
        detail:
          "Services are positioned by dependency, not by a fixed grid. Anomalies ripple outward from the node where they originate, so the blast radius is visible before someone reads a single label.",
      },
      {
        title: "Streaming-first queries",
        detail:
          "Aggregates are computed incrementally in ClickHouse and pushed over a multiplexed WebSocket, keeping the canvas live while raw events remain one keystroke away.",
      },
      {
        title: "Calm during incidents",
        detail:
          "A deliberately restrained severity palette, keyboard navigation for every view, and a triage panel that keeps hypothesis, owner and next action in one place.",
      },
    ],
    outcome:
      "Orbit processes 1.2 million events per minute at a p95 query time of 480 ms. In week-long trials with two on-call teams, median time-to-triage dropped by 42% compared with their previous dashboard stack.",
    metrics: [
      { value: "1.2 M", label: "Events processed per minute" },
      { value: "480 ms", label: "p95 query latency during incidents" },
      { value: "42%", label: "Faster median triage in team trials" },
    ],
    highlights: [
      "Dependency-aware service map rendered on a custom Canvas layer",
      "Incremental aggregates streamed over a single multiplexed socket",
      "Full keyboard path from alert to raw event trace",
    ],
    reflection:
      "On-call software has to lower cortisol. Every design decision was tested against one question: does this help someone find the fire before they panic?",
    links: [],
  },
  {
    slug: "sonic-atlas",
    title: "Sonic Atlas",
    category: "3D & WebGL",
    year: "2024",
    tagline: "A spatial field guide to the sounds of six cities.",
    summary:
      "An interactive audio map that places original field recordings in a navigable 3D constellation, built as a public experiment in sound and place.",
    role: "Creative technologist",
    timeline: "6 weeks",
    team: "Solo experiment",
    cover: "/images/projects/sonic-atlas.svg",
    accent: "#ff7bc8",
    accentSoft: "#9b8cff",
    stack: [
      "Three.js",
      "React Three Fiber",
      "Web Audio API",
      "MapLibre GL JS",
      "GLSL",
      "TypeScript",
    ],
    overview: [
      "Sonic Atlas began with a small question: what does a city sound like at 5 a.m., and how do you show that without flattening it into a playlist? The answer is a 3D constellation of field recordings, positioned by time of day and neighbourhood.",
      "Visitors can take a guided tour or free-roam with their cursor. Each recording is a glowing beacon: approach it, listen, and the surrounding cityscape rearranges into its waveform and location notes.",
    ],
    challenge:
      "Making spatial audio navigable for people without specialist tools, including anyone who prefers a keyboard, a small screen or reduced motion.",
    approach: [
      {
        title: "Sound as landmarks",
        detail:
          "Each of the 90+ recordings sits on a simple coordinate system — time of day on one axis, distance from the city centre on another — so the layout is legible before any sound plays.",
      },
      {
        title: "Audio that waits for permission",
        detail:
          "Nothing autoplays. One deliberate click starts a recording, crossfades between beacons and reveals a live waveform that doubles as a scrubber.",
      },
      {
        title: "Built to be explored slowly",
        detail:
          "A guided tour offers a low-effort path, while free-roam rewards curiosity. Reduced-motion mode swaps drifting camera motion for crisp cuts and a flat, fully keyboard-accessible list view.",
      },
    ],
    outcome:
      "Sonic Atlas launched as a public experiment and was featured in a local design newsletter. It loads in 2.1 MB, averages an 8 ms audio trigger latency, and became the foundation for later immersive interfaces in my client work.",
    metrics: [
      { value: "90+", label: "Original field recordings placed in space" },
      { value: "8 ms", label: "Average audio trigger latency" },
      { value: "2.1 MB", label: "Initial page weight, audio excluded" },
    ],
    highlights: [
      "Web Audio graph with gapless crossfades and live waveform scrubbing",
      "Purpose-built reduced-motion and list-view alternatives with full parity",
      "Procedural city shaders driven by real geographic footprints",
    ],
    reflection:
      "The quietest part of the project was the most important: giving people a clear way to say no to sound, and a reason to say yes.",
    links: [],
  },
  {
    slug: "relay-queue",
    title: "Relay Queue",
    category: "Open Source",
    year: "2025",
    tagline: "A type-safe background job toolkit that gets out of your way.",
    summary:
      "A small, dependency-free job queue for TypeScript teams, with adapters for Redis and PostgreSQL and a local dashboard for inspecting work.",
    role: "Creator & maintainer",
    timeline: "Ongoing",
    team: "Open-source contributors",
    cover: "/images/projects/relay-queue.svg",
    accent: "#5ff0c2",
    accentSoft: "#5fe4ff",
    stack: [
      "TypeScript",
      "Node.js",
      "Redis",
      "PostgreSQL",
      "Vitest",
      "GitHub Actions",
    ],
    overview: [
      "Relay is a background job toolkit for teams who want typed tasks, retries and visibility without adopting a small platform. The core is zero-dependency TypeScript; storage lives behind a tiny adapter interface with first-party Redis and PostgreSQL drivers.",
      "It ships with a local dashboard for inspecting queues, retrying failures and reading job timelines — the visibility developers usually only get after paying for an orchestration service.",
    ],
    challenge:
      "Most queue libraries force a trade-off between type safety, operational visibility and a small dependency footprint. Relay was built to refuse that trade-off.",
    approach: [
      {
        title: "Types all the way down",
        detail:
          "Task payloads, return values, retry policies and events are inferred from a single registry definition. A misspelled task name or payload shape is a compile error, not a 3 a.m. incident.",
      },
      {
        title: "Adapters, not lock-in",
        detail:
          "The core scheduler knows nothing about storage. Redis and PostgreSQL drivers implement the same small contract, so teams can start with what they already run.",
      },
      {
        title: "Debuggable by default",
        detail:
          "Every state transition is timestamped. The dashboard shows attempts, back-off timers and dead-letter jobs, and can replay any job from the exact step that failed.",
      },
    ],
    outcome:
      "Relay reached 3.2k weekly downloads and passed a 72-hour delivery soak test at 99.99% with zero runtime dependencies in the core package. It is now used by small product teams for email, billing sync and webhook work.",
    metrics: [
      { value: "0", label: "Runtime dependencies in the core package" },
      { value: "99.99%", label: "Delivery in a 72-hour soak test" },
      { value: "3.2k", label: "Weekly npm downloads" },
    ],
    highlights: [
      "End-to-end inferred task registry for payloads and return values",
      "Swappable Redis and PostgreSQL storage adapters",
      "Local ops dashboard with retries, timelines and dead-letter replay",
    ],
    reflection:
      "Open source is product design with the doors open. The best ideas came from issues that started with “this might be a silly question…”",
    links: [],
  },
  {
    slug: "paperplane",
    title: "Paperplane",
    category: "AI & Tools",
    year: "2026",
    tagline:
      "A research copilot that shows its sources before it shows its confidence.",
    summary:
      "A local-first reading assistant that helps small teams turn a pile of papers into a cited, shareable evidence brief.",
    role: "Product engineer",
    timeline: "8 weeks",
    team: "2 engineers, 1 researcher",
    cover: "/images/projects/paperplane.svg",
    accent: "#b69cff",
    accentSoft: "#ffc86b",
    stack: [
      "Next.js",
      "TypeScript",
      "Ollama",
      "sqlite-vec",
      "PDF.js",
      "Tailwind CSS",
    ],
    overview: [
      "Paperplane is a reading assistant for research-heavy teams who cannot afford confident-sounding guesswork. Drop in a folder of PDFs and it builds a local vector index, then answers questions with sentence-level citations back to the source.",
      "It runs entirely on a laptop with a local model through Ollama, or can point at any OpenAI-compatible endpoint. Nothing leaves the machine unless the team explicitly configures it to.",
    ],
    challenge:
      "Getting useful synthesis out of messy PDFs without hallucinated citations or forcing teams to upload confidential research to a paid API.",
    approach: [
      {
        title: "Evidence before answer",
        detail:
          "Answers are assembled from retrieved passages and streamed alongside their citations. When retrieval confidence is low, Paperplane says so and shows what it could not find.",
      },
      {
        title: "Local-first, cloud-optional",
        detail:
          "Ollama is the default model provider and sqlite-vec handles embeddings, so the whole pipeline works offline. A provider adapter keeps hosted endpoints optional rather than required.",
      },
      {
        title: "From reading to a shared brief",
        detail:
          "Claim cards can be pinned, challenged or grouped into an evidence brief, then exported as Markdown with citations intact for the rest of the team.",
      },
    ],
    outcome:
      "On a 240-question internal evaluation set, 93% of generated citation links pointed to the passage that actually supported the claim. Pilot teams reached a first-pass literature review 6.4× faster than their manual spreadsheet workflow.",
    metrics: [
      { value: "93%", label: "Citation accuracy on a 240-question eval set" },
      { value: "6.4×", label: "Faster first-pass literature reviews in pilot" },
      { value: "100%", label: "Answers linked to a source passage" },
    ],
    highlights: [
      "Sentence-level citation engine with low-confidence warnings",
      "Offline local pipeline using Ollama and sqlite-vec",
      "Exportable evidence briefs with citations preserved in Markdown",
    ],
    reflection:
      "The goal was never to make the model sound smarter. It was to make it easier for a human to check the work — and to notice when there was nothing solid to stand on.",
    links: [],
  },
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
