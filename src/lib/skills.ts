import type { Moon } from "./moons";
import type { Project } from "@/data/portfolio";
export const planets = [
  "Mercury",
  "Venus",
  "Earth",
  "Mars",
  "Jupiter",
  "Saturn",
  "Uranus",
  "Neptune",
];
const asteroids = [
  "Ceres",
  "Vesta",
  "Pallas",
  "Hygiea",
  "Eros",
  "Bennu",
  "Itokawa",
  "Psyche",
];
export type Skill = {
  name: string;
  slug: string;
  body: string;
  parent: string;
  kind: "planet" | "moon" | "asteroid";
};
export function skillMap(
  entries: { title: string }[],
  projects: Project[],
  moons: Moon[],
): Skill[] {
  const names = [
    ...entries.map((e) => e.title),
    ...projects.flatMap((p) => p.stack),
  ]
    .map((n) => n.trim())
    .filter(Boolean);
  const unique = new Map<string, string>();
  for (const name of names)
    if (!unique.has(name.toLowerCase())) unique.set(name.toLowerCase(), name);
  const visible = moons.filter((m) => m.visible);
  return Array.from(unique, ([key, name], i) => {
    const slug = key
      .replaceAll("+", "-plus")
      .replaceAll("#", "-sharp")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const base = {
      name,
      slug: slug && ![".", ".."].includes(slug) ? slug : "skill-" + i,
    };
    if (i < 8) return { ...base, body: planets[i], kind: "planet", parent: "" };
    const moon = visible[i - 8];
    if (moon)
      return { ...base, body: moon.name, kind: "moon", parent: moon.planet };
    const j = i - 8 - visible.length;
    return {
      ...base,
      body: asteroids[j] ?? "Asteroid " + (j + 1),
      kind: "asteroid",
      parent: "",
    };
  }).map(
    (s, i, all) =>
      ({
        ...s,
        slug: all.some((other, j) => j !== i && other.slug === s.slug)
          ? s.slug +
            "-" +
            Array.from(s.name)
              .map((c) => c.codePointAt(0)?.toString(16))
              .join("")
          : s.slug,
      }) as Skill,
  );
}

export const guides: Record<string, [string, string, string]> = {
  "next.js": [
    "Next.js builds websites with React. It can prepare pages on a server and send interactive parts to the browser.",
    "Routes, server rendering and data loading",
    "A project catalogue can load a case study by its URL and send just the gallery controls to the browser.",
  ],
  "react three fiber": [
    "React Three Fiber lets React components describe a Three.js scene.",
    "Meshes, scene state and the animation loop",
    "A planet component can load a texture once, then update its rotation on each frame.",
  ],
  "three.js": [
    "Three.js draws interactive 3D scenes in the browser.",
    "Geometry, cameras, lighting and materials",
    "A product viewer can show how light falls on a surface as you turn the model.",
  ],
  glsl: [
    "GLSL is a language for programs that run on the graphics processor.",
    "Vertex shaders, fragment shaders and uniforms",
    "A shader can brighten the rim of a planet by comparing the surface direction with the camera angle.",
  ],
  zustand: [
    "Zustand stores shared state for React components.",
    "Stores, actions and selectors",
    "A scene and a sidebar can read the same selected planet without passing it through every component.",
  ],
  typescript: [
    "TypeScript adds type checking to JavaScript.",
    "Object types, unions and narrowing",
    "A project type can require a title and make its demo link optional, catching missing data before a build.",
  ],
  drei: [
    "Drei provides reusable helpers for React Three Fiber.",
    "Orbit controls, model loading and environment lighting",
    "A model viewer can use orbit controls to let a visitor zoom and rotate around a product.",
  ],
  "shopify storefront api": [
    "The Storefront API lets a custom shop read products and manage a cart.",
    "GraphQL, product variants and cart operations",
    "A storefront can fetch the price of the chosen size before adding that variant to the cart.",
  ],
  "tailwind css": [
    "Tailwind CSS provides small styling classes that combine in HTML or JSX.",
    "Spacing, layout, responsive breakpoints and focus states",
    "A one-column gallery can switch to three columns when there is enough room.",
  ],
  trpc: [
    "tRPC connects a TypeScript client to server functions using shared types.",
    "Routers, procedures and input validation",
    "Renaming a field on a server response can flag every outdated use in a dashboard.",
  ],
  clickhouse: [
    "ClickHouse is a column-oriented database for analytical queries.",
    "Event tables, grouping and aggregation",
    "An analytics view can count visits by day while reading only the relevant columns.",
  ],
  redis: [
    "Redis stores frequently used data in memory.",
    "Keys, expiration times and counters",
    "A dashboard can cache an expensive report briefly and refresh it when the cached entry expires.",
  ],
  websockets: [
    "WebSockets keep a two-way connection open between a browser and a server.",
    "Events, connection state and reconnection",
    "A live dashboard can display each incoming update without repeatedly refreshing the page.",
  ],
  "web audio api": [
    "The Web Audio API creates and processes sound inside a browser.",
    "Audio contexts, oscillators and gain",
    "A mute control can fade out an interface sound smoothly when a user switches audio off.",
  ],
  "maplibre gl js": [
    "MapLibre GL JS draws interactive maps with browser graphics acceleration.",
    "Vector tiles, layers and map events",
    "Selecting a marker can highlight a route and show details for that location.",
  ],
  "node.js": [
    "Node.js runs JavaScript outside the browser.",
    "HTTP requests, asynchronous work and file access",
    "A server can validate a form before saving a message and sending back a confirmation.",
  ],
  postgresql: [
    "PostgreSQL stores structured information in related tables.",
    "SQL, joins, constraints and transactions",
    "A linking table can connect many skills to many projects without duplicating project records.",
  ],
  vitest: [
    "Vitest runs automated tests for JavaScript and TypeScript.",
    "Assertions, mocks and test cases",
    "A test can verify that an empty contact form fails validation and a valid form passes.",
  ],
  "github actions": [
    "GitHub Actions runs workflows in response to repository events.",
    "Workflow files, jobs and runners",
    "A pull request can trigger a build and test run before changes are merged.",
  ],
  ollama: [
    "Ollama runs language models locally and makes them available through an API.",
    "Local inference, model selection and streaming",
    "A document assistant can send relevant passages to a local model to draft an answer.",
  ],
  "sqlite-vec": [
    "sqlite-vec adds vector search to SQLite.",
    "Embeddings, distance and nearest neighbours",
    "A document search can retrieve passages with similar meanings even when the words differ.",
  ],
  "pdf.js": [
    "PDF.js reads PDF documents and renders pages in the browser.",
    "Page loading, canvas rendering and text extraction",
    "A reader can display a page and highlight a matching phrase in its text layer.",
  ],
};
