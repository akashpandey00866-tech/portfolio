# NEXORA UNIVERSE

Next.js App Router portfolio with a Three.js universe, professional browsing mode and a private Supabase content console. This is a server-rendered application. Use a Node host that supports Next.js proxy, server actions and route handlers. A static file host cannot run these features.

See the [architecture guide](docs/architecture.md) for module responsibilities, setup modes, API conventions and verification.

## Run the local portfolio in two terminals

Use Node 24 and npm. Install dependencies once with `npm ci` from the repository root on a fresh checkout. Use `node scripts/local-user.mjs` once if you have no local account. Keep the existing `.nexora-local` folder private. Leave Supabase settings unset for this local mode.

**Terminal 1**

```powershell
cd E:\portfolio\backend
npm run dev
```

Wait for [API health](http://127.0.0.1:3311/health) to report ok.

**Terminal 2**

```powershell
cd E:\portfolio\frontend
npm run dev
```

Open [the portfolio](http://127.0.0.1:3310) or [admin login](http://127.0.0.1:3310/admin/login). Use the exact loopback address for local login. Ctrl+C stops each process in its own terminal. Restart the backend after editing its TypeScript files. The frontend reloads during development.

From the root, the equivalent commands are `npm run backend` and `npm run frontend`. For a production preview, build at the root and use `npm run frontend:start` with the API running. Alternatively `npm run local` starts both after a build. Stop both processes before switching startup modes or running `node tests/frontend-upload.mjs` against a disposable build copy.

- `frontend/` holds the UI components, styles and Next.js launcher.
- `backend/` runs the local HTTP API for login, projects, content, uploads, music, moons and messages. It reads the existing local data from the project root.
- `app/` holds Next.js pages, server actions and route handlers. The server-side client in `src/lib/api.ts` connects these to the API. Shared code, public assets and the npm lockfile stay at the root. Both folders run from this repository.
- Supabase remains a separate configuration. Keep the local services on loopback.

## Run without the local editor

Use Node 24 and npm. Run `npm ci`, then `npm run dev -- --port 3300`. For a production build run `npm run build` and `npm start -- --port 3300`. Open http://localhost:3300. Rebuild after changing public environment variables.

Without Supabase, six fictional case studies demonstrate the public pages. Set `NEXT_PUBLIC_SAMPLE_MODE=false` for empty states. The login and inquiry endpoints fail closed without configuration. No message is mailed or queued in that state. Once configured, only published database content appears. The original example slugs can be reused in the CMS.

## Local editor without containers

For an existing local account, run `npm run build` after source changes and `npm run local`. Open http://127.0.0.1:3310/admin/login. On a fresh checkout, run `node scripts/local-user.mjs` once first. Use `node scripts/local-user.mjs --reset` to change local credentials. The prompt hides both inputs.

This opt-in process binds to IPv4 loopback. Keep it off public proxies. It stores a salted password hash, one active one-hour session and sample project edits in the ignored .nexora-local directory. Do not publish that directory. The editor changes the title, screenshot, symbol, summary, challenge and outcome of existing examples. Supabase authentication and production content remain separate.

## Configure a separate local Supabase project

On Windows with a running local Docker-compatible engine, run `npm run setup:local` after `npm ci`. The repository includes the Supabase CLI. The command starts the local stack, applies migrations, creates a missing .env.local without overwriting existing credentials, prompts privately for a password, verifies the account and grants the administrator role. Use a new password. Restart Next.js on port 3300 and open /admin/login. To stop the stack run `npx supabase stop`.

Create the case study in /admin/projects. Upload screenshots in /admin/media. Number their titles (01 Cover, 02 Dashboard) to choose the first published image as the cover. Select the project and its symbol in /admin/universe. Publish the project and its media, then open the galaxy under Projects to check the preview and full case study.

### Manual setup

1. Install Docker and use the project CLI through npx. From this directory run `supabase start`. The included supabase/config.toml binds API port 54321, Studio 54323 and local mail 54324. Check `supabase migration list --local`. Apply any pending migrations with `supabase migration up --local`. Never point isolated tests at production.
2. Copy .env.example to .env.local. Use the local API URL, anon key and service_role key from `supabase status` for NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY respectively. Keep the last key on the server. Use NEXT_PUBLIC_SITE_URL=http://localhost:3300 without a trailing slash. TRUSTED_IP_HEADER must remain empty unless a trusted proxy strips incoming copies and sets a single client IP. Without this header authentication still has account-specific limits and a shared aggregate cap. Other traffic uses shared limits.
3. Create a confirmed user in Studio under Authentication, Users. From Studio SQL editor, insert that user's UUID with the following statement after replacing the placeholder.

   ```sql
   insert into public.administrator_roles(id)
   values ('<confirmed-user-uuid>'::uuid);
   ```
4. Visit /admin/login. For recovery, request a reset and follow the local email link in the same browser, then set a new password in Account. In a hosted project, disable public signups, set the site URL and allow only the exact /admin/recover callback on your origin. Apply the migration in a clean project and verify its grants before use. No public deployment is required.
5. Publish categories and skills before linking them to projects. Enter architecture as one source -> destination pair per line. Media requires a saved project. Publish both the media record and its parent. Remove media before deleting a project. Use profile records for biography and HTTPS social links. Settings records appear under Innovation, and the latest published SEO description controls the homepage. Only use demos you have permission to embed.
6. Use /admin/inquiries to check delivery. A confirmation requires a successful database insert. The CSV excludes private notes. No email provider is required. Analytics collection starts paused.

## Analytics and privacy

Apply both migrations in order with `supabase migration up --local` for local development. For an authorized hosted project use its SQL editor to run only migrations absent from that project. Keep SUPABASE_SERVICE_ROLE_KEY in server secrets. Set TRUSTED_COUNTRY_HEADER only for a header your own trusted proxy overwrites with a two-letter country code. Without it country is Unknown. Leave TRUSTED_IP_HEADER unset for a shared rate limit. Disable request-body, cookie and raw address logging on infrastructure you control.

At /admin/analytics open Privacy settings, choose 1–30 days, and save. Collection requires both the site switch and the visitor’s opt-in. /privacy allows withdrawal. No ID goes to the inbox. The project catalog and reports use separate permissions. Aggregates are calculated at query time. Run Save and run cleanup at least daily even when paused, or schedule a daily call to public.analytics_cleanup() as service_role in a trusted server job. New batches also remove expired rows. Ensure an operator or scheduler is assigned before enabling collection. Without it inactive sites can retain expired rows until the next cleanup. Reports exclude expired data. Choose at most 14 days for full previous-period comparisons with 30-day retention.

## Hosting

Use an eligible account under the [GitHub terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service) and [Supabase terms](https://supabase.com/terms). GitHub requires at least 13 and the applicable local minimum age. Eligibility for a specific account was not verified. Review [Supabase Free quotas](https://supabase.com/pricing) before launch, including 500 MB database, 1 GB file storage and 5 GB egress. Keep uploads small and monitor database growth. No automatic paid upgrade is required. [Vercel Hobby terms](https://vercel.com/legal/terms) restrict use to personal or non-commercial projects. Do not assume a client-facing portfolio qualifies.

For self-hosting on an existing authorized machine, use a private GitHub repository excluding .env files except the blank template, test-output, .next and node_modules. Review changes and secrets before pushing. Check out the approved revision as an unprivileged user, configure the real HTTPS origin, Supabase keys and recovery callback, run `npm ci`, `npm run build` and `npm start -- --hostname 127.0.0.1 --port 3300` under a process supervisor. Terminate TLS at a reverse proxy, forward the original Host and scheme, restrict request size, omit access logs, and expose only HTTPS. Verify sign-in and delivery on staging before publishing. This assumes existing infrastructure and does not guarantee free public hosting.

## Verification

Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:browser` and `npm audit`. Browser tests launch a local production server and require port 3300 and Chrome or CHROME_CHANNEL=msedge. Use a clean sample build with no Supabase environment variables. PostgreSQL tests create an ephemeral PGlite database. Regenerate row types with `node tests/db.mjs --types`. These checks do not replace testing against real Auth and Storage services.

See FINAL-VERIFICATION.md for Part 4. Earlier records include RECOVERY-REPORT.md, PART-2-IMPLEMENTATION.md, PART-3-IMPLEMENTATION.md, VISUAL-FIDELITY-REPORT.md, SECURITY-REPORT.md and TEST-RESULTS.md for evidence and limitations. The original Part 1 notes and verification summary are historical. The font license is in public/fonts/OFL.txt.

<details>
<summary>Archived Part 1 notes, superseded by the instructions above</summary>

# NEXORA UNIVERSE

**Interactive 3D developer portfolio** — a production-oriented, cinematic 3D universe combined with a professional, accessible, client-friendly portfolio.

> **Note:** This is **Part 1** of a four-part process. The project is under active development and documented here so future contributors can pick up where we left off.

---

## ⚠️ What This Is (and Isn't)

| ✅ It is | ❌ It isn't |
|---|---|
| An interactive, cinematic 3D developer portfolio built with Next.js, Three.js, and React Three Fiber | A gaming site or generic portfolio template |
| Production-ready: runs `next build` / `next start`, passes typecheck and lint | A simple animated landing page |
| Accessible: reduced-motion support, keyboard navigation, ARIA labels | Dependent on paid APIs, templates, or third-party fonts |
| Full four-part roadmap documented | A finished product — further parts follow |

---

## 📦 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js **16.5.3** (App Router, production-ready) |
| Language | React **19.3.1**, TypeScript **strict mode** |
| Styling | Tailwind CSS **4.3.3**, `@tailwindcss/turbopack` |
| UI components | shadcn/ui (Radix UI primitives) |
| 3D | Three.js **0.187.0**, React Three Fiber **9.8.2**, Drei **10.7.9**, Postprocessing **6.39.6** |
| Motion | CSS `@keyframes` + IntersectionObserver `Reveal` (no motion library) |
| Fonts | Self-hosted variable fonts: **Manrope**, **Space Grotesk**, **JetBrains Mono** (SIL OFL-1.1) |
| Icons | Custom inline SVGs |
| Form handling | Zero-backend: validation + `mailto:` handoff + copy/brief buttons |
| Deployment | Static export (`.next/`), Vercel‑compatible, `next start` on port 3300 |

### Dependency Pinning

- `three@0.187.0` is pinned because `postprocessing@6.39.6` requires it.
- No motion library is used; CSS + IntersectionObserver handle reveals.

---

## 📁 Project Structure

```
E:\portfolio
├─ app/                    # Next.js App Router pages & routes
│  ├─ layout.tsx          # Root layout, metadata, boot script, motion toggle
│  ├─ page.tsx            # Home page (WebGL mounts only on /)
│  ├─ projects/[slug]/    # Dynamic project pages
│  ├─ opengraph-image.tsx
│  ├─ robots.ts
│  ├─ sitemap.ts
│  ├─ error.tsx
│  └─ not-found.tsx
├─ src/
│  ├─ components/          # Reusable UI, Three.js layers, sections
│  │  ├─ layout/           # header, footer, command palette
│  │  ├─ three/            # UniverseScene, UniverseCanvas, effects
│  │  ├─ sections/         # hero, about, expertise, missions, contact
│  │  ├─ shared/           # brand-mark, social-icon, reveal, badges
│  │  └─ ui/               # shadcn-style button, card, dialog, etc.
│  ├─ styles/              # globals.css (fonts, design tokens, breakpoints)
│  ├─ shaders/             # GLSL shader source files
│  ├─ data/                # portfolio.ts (all sample content)
│  └─ lib/                 # utils, command palette, clipboard, scroll
├─ public/
│  ├─ fonts/               # Manrope, Space Grotesk, JetBrains Mono (variable WOFF2)
│  ├─ images/
│  │  └─ projects/         # 6 hand-authored cover SVGs
│  ├─ models/              # (placeholder/README.md)
│  └─ textures/            # (placeholder/README.md)
├─ proxy.ts                # Rewrites unknown /projects/<slug> → /_not-found (HTTP 404)
├─ next.config.ts          # cacheComponents, partialPrefetching, Tailwind CSS rule
├─ package.json            # Scripts, pinned dependencies
└─ tsconfig.json           # Path aliases: @/*, components.json
```

### Required Folders (must exist)

- `src/styles`
- `src/shaders`
- `public/fonts`
- `public/textures`
- `public/models`

---

## 🚀 Getting Started

### Development

```bash
npm run dev
# or: pnpm dev
# or: bun dev
```

Runs the app in development mode via **Turbopack** (Next 16.5.3). Open [http://localhost:3000](http://localhost:3000) to see it.

### Production Build

```bash
npm run build   # next build  →  .next/  + static export
npm run start   # next start      →  port 3300
npm run lint    # eslint
npm run typecheck # tsc --noEmit
```

All three (`build`, `lint`, `typecheck`) pass cleanly on the default branch.

### Verification After Build

After `npm run build`, the following are generated:

- `/` (static homepage)
- `6` static `/projects/<slug>` pages
- Partial-prerender `/projects/[slug]`
- `/opengraph-image` route
- `/robots.txt`
- `/sitemap.xml`
- `/manifest.webmanifest`
- `/icon.svg`

---

## 🛠️ Scripts (package.json)

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "typecheck": "tsc --noEmit"
  }
}
```

---

## 🌐 Metadata & Routes

| Route | Purpose |
|---|---|
| `/` | Home — 3D universe + scroll sections |
| `/projects/[slug]` | Project detail pages (slug must match `src/data/portfolio.ts`) |
| `/_not-found` | 404 page for unknown slugs (HTML `<meta name="robots" content="noindex">`) |
| `/opengraph-image` | OG image endpoint |
| `/robots.txt` | Robots directives |
| `/sitemap.xml` | Sitemap with all routes |
| `/manifest.webmanifest` | PWA manifest |
| `/icon.svg` | Favicon |

### Proxy (unknown slug → 404)

`proxy.ts` rewrites any `/projects/<slug>` where the slug does **not** match a known entry in `src/data/portfolio.ts` to `/_not-found` with HTTP 404 status **before streaming starts**. Known slugs return 200. Trailing-slash variants are also handled (308 redirect).

---

## ⚙️ Core Behaviors

### Motion Preference

- Persisted in `localStorage` key `nexora-motion` (`"on"` / `"off"`).
- Defaults to system `prefers-reduced-motion`.
- Toggles `html.motion-off` class; on/off remounts the WebGL canvas.
- Inline boot script in `app/layout.tsx`.
- Command-palette action: searching "motion" toggles on/off.

### WebGL Gating

- WebGL layer mounts **only** on `/` (home).
- Client preference detection: motion must be enabled AND WebGL must be available.
- Compact/portrait viewports (`max-height: 760px`) skip postprocessing; desktop uses Bloom + Vignette.

### Contact Form

- Zero-backend: validation + `mailto:` handoff + **Copy email** / **Copy brief** buttons.
- State tracking: `idle | copying | copied | error`.
- Focus-first-invalid, `aria-invalid`/`aria-describedby`, mailto handoff, status-region focus all verified.
- Emails send to `hello@nexora.dev` (from `siteConfig`).

### Command Palette (Ctrl+K)

- 18 options: Home, About, Expertise, Missions, Projects, Paperplane, Lumen Commerce, Orbit Analytics, Sonic Atlas, Relay Queue, Aether Studio, Contact, Motion, Reduced Motion, Motion On, Motion Off, GitHub, LinkedIn, X.
- Keyboard navigation (Arrow keys, Home/End), Enter navigates.
- Escape closes.
- Dynamic email label updates when motion toggle changes.

### Mobile Nav Dialog

- Opens on hamburger click, Escape closes, and closes after navigation (pathname effect removed from header).
- No `on:click` penalty on `<a>` elements inside.

### Short Viewport Fix

- `max-height: 760px` media query tightens hero margins and hides the scroll cue for laptops with short viewports.

### Missions Filter Chips

- Semi-transparent dark backgrounds with `backdrop-blur` for readability over the WebGL canvas.
- Opaque backgrounds applied for reliability (previously semi-transparent caused overlap issues at certain scroll positions).

### Z-Index Layering

| Element | z-index |
|---|---|
| Universe layer | `z-1` |
| Main content | `z-10` |
| Footer | `z-10` |
| Header | `z-40` |
| Scroll bar | `z-60` |
| Dialogs | `z-80` / `z-81` |

### Smooth Scroll

- `<html data-scroll-behavior="smooth">` suppresses Next.js smooth-scroll warning.
- `.layout-main { pointer-events: none }` so the hero canvas receives clicks.

---

## 🎨 Design System

### Color Tokens (src/styles/globals.css)

- Background: `#05060d`
- Foreground: `#eef2ff`
- Accent: `#a78bfa` (primary), with project-specific accents per project
- Muted: `#121729`
- Destructive: `#ff6b81`

### Typography

- **Display**: Space Grotesk variable (400–700)
- **Body**: Manrope variable (400–800)
- **Mono**: JetBrains Mono variable (400–700)
- `font-display: swap` on all font-face rules for instant fallback rendering.

### Fonts (self-hosted, SIL OFL-1.1)

| File | Family | Weights | Source |
|---|---|---|---|
| `manrope-latin-var.woff2` | Manrope | 400–800 | [fontsource.org/fonts/manrope](https://fontsource.org/fonts/manrope) |
| `space-grotesk-latin-var.woff2` | Space Grotesk | 400–700 | [fontsource.org/fonts/space-grotesk](https://fontsource.org/fonts/space-grotesk) |
| `jetbrains-mono-latin-var.woff2` | JetBrains Mono | 400–700 | [fontsource.org/fonts/jetbrains-mono](https://fontsource.org/fonts/jetbrains-mono) |

Preloaded in `app/layout.tsx` via `react-dom` `preload`.

---

## 📦 Assets

### Project covers

School Portal and Lost and Found use local SVG covers under `public/images/`. Other projects use uploaded images or the shared fallback.

### Font Files

- `public/fonts/manrope-latin-var.woff2` (24.5 KB)
- `public/fonts/space-grotesk-latin-var.woff2` (22.3 KB)
- `public/fonts/jetbrains-mono-latin-var.woff2` (31.4 KB)
- `public/OFL.txt` (full license text)
- `public/fonts/README.md` (font attributions)

All three families are **SIL Open Font License, Version 1.1**.

### Textures / Models (placeholders)

- `public/textures/README.md` — documents that this folder exists for future texture assets.
- `public/models/README.md` — documents this folder for future 3D model assets.

---

## 🧩 Components (selected)

### Layout

- `site-header.tsx` — hamburger → mobile nav dialog; Escape closes; pathname close-effect removed.
- `site-footer.tsx` — contact links, copyright.
- `command-palette.tsx` — Ctrl+K, 18 options, keyboard nav, Enter navigates, dynamic email label, motion toggle action.
- `motion-toggle.tsx` — toggles `motion-off` class, persists in localStorage, remounts WebGL canvas.

### Three.js / WebGL

- `UniverseScene.tsx` — root canvas, WebGL gating, motion preference.
- `UniverseCanvas.tsx` — layout wrapper, `<pointer-capture>` handling.
- `Starfield.tsx`, `OrbitSystem.tsx`, `CameraRig.tsx` — scene content.
- `SceneEffects.tsx` — Bloom + Vignette (desktop only; compact views skip postprocessing).
- `NexoraCore.tsx` — core composition.

### Sections

- `hero.tsx` — entrance hero, Reveal component, motion-off forced visible.
- `about.tsx` — hero stats, principles.
- `expertise.tsx` — expertise tabs, filter chips with semi-transparent dark backgrounds + backdrop-blur.
- `missions.tsx` — mission logs / orbit facts.
- `journey.tsx` — flight path timeline.
- `contact.tsx` — contact section, contact-form.
- `projects.tsx` — filter chips, project grid.

### UI

- `brand-mark.tsx` — inline SVG logo.
- `social-icon.tsx` — inline custom SVGs for GitHub/LinkedIn/X.
- `reveal.tsx` — hides `.js .reveal` until `data-visible="true"`; `motion-off` forces visible.
- `badge.tsx`, `button.tsx`, `card.tsx`, `dialog.tsx`, `input.tsx`, `textarea.tsx` — shadcn/ui style.

### Forms

- `contact-form.tsx` — validation, copy-email, copy-brief, mailto handoff, status region.

### Shared

- `section-heading.tsx` — section title with anchor.

---

## 🧪 Verification Status

### Passed (all three)

| Check | Status |
|---|---|
| `npm run typecheck` | ✅ Clean |
| `npm run lint` | ✅ Clean |
| `npm run build` | ✅ Clean (static + prerender + metadata routes) |

### Browser-Verified (manual)

| Feature | Status |
|---|---|
| Home renders with WebGL canvas (912×670) | ✅ No hydration/console errors (benign `THREE.Clock` deprecation only) |
| Motion toggle persists across reloads | ✅ |
| Command palette Ctrl+K open/close, Esc, Enter navigation | ✅ |
| Mobile nav dialog open/close (hamburger, Escape) | ✅ |
| Contact form validation, copy-email/copy-brief, mailto handoff | ✅ |
| Unknown project slug → HTTP 404 with "Signal lost" not-found page | ✅ |
| Trailing-slash redirect 308 | ✅ |
| URL-encoded slugs handled correctly | ✅ |
| OG/metadata routes (status, content type, OG tags, canonical) | ✅ |
| Production `next start` on port 3300 — all routes verified | ✅ |
| Short-viewport hero CSS (760px) | ✅ |
| Missions filter chip readability (opaque backgrounds) | ✅ |
| LCP image fix: `loading="eager" + fetchPriority="high"` instead of `priority` | ✅ |

### Known Limitations / Pending

| Limitation | Context |
|---|---|
| Headless Chrome cannot capture client-rendered sections (e.g., `#missions` scrolled content shows blank 5KB image) | SSR limitation; requires in-browser verification |
| `.woff2` files are real Fontsource variable fonts (31KB–24KB), **not** placeholders — earlier summary was incorrect | Already real fonts, but verify rendering on first load |
| Production `next start` full verification checklist still includes: mobile nav dialog in production, command palette Escape and actions, copy-error labels, OG/metadata routes | Manual in-browser checks needed |
| Visual issue at ~912px: Missions category filter row may still overlap WebGL core at certain scroll positions | CSS fix applied; needs re-verification |
| `README.md` previously summarized font files as 76–78 byte placeholders — they are actually real Fontsource WOFF2 files (22–31 KB) | This README corrects that |
| No automated tests exist; verification is manual via browser tool + build/lint/typecheck | Future work |

---

## 📝 Sample Persona & Data Disclaimers

- **Persona**: "Aarav Mehta", Full-stack engineer & creative technologist, based in Bengaluru, India.
- **Site brand**: "NEXORA UNIVERSE", short brand "NEXORA".
- **Social URLs**: GitHub (`https://github.com/aaravmehta`), LinkedIn (`https://www.linkedin.com/in/aaravmehta`), X (`https://x.com/aaravmehta`) — these are **sample/placeholder** URLs.
- **Case-study content**: All project descriptions, metrics, and highlights are **sample content** for portfolio purposes.
- **Contact**: `mailto:hello@nexora.dev` only — no backend form submission. The contact form validates, tracks copy/brief state, and hands off to `mailto:`.
- **Availability**: "Open for select missions after Q2 2027" — sample text.
- **Response time**: "Usually replies within 2 working days" — sample text.

---

## 🛠️ Local Setup Checklist

| Step | Command | Notes |
|---|---|---|
| 1. Install dependencies | `npm install` | Or `pnpm install` / `bun install` |
| 2. Verify typecheck | `npm run typecheck` | Must pass clean |
| 3. Verify lint | `npm run lint` | Must pass clean |
| 4. Start dev server | `npm run dev` | Turbopack, localhost:3000 |
| 5. Build for production | `npm run build` | Generates `.next/`, static routes |
| 6. Smoke-test production | `npm run start` | Port 3300; verify all routes |
| 7. Check motion toggle | Toggle system reduced-motion, verify canvas remount |
| 8. Test command palette | Ctrl+K, navigate with keyboard, Escape closes |
| 9. Test contact form | Fill, submit, verify mailto handoff + copy-states |
| 10. Verify unknown slug → 404 | Browse to `/projects/nonexistent` → should land on 404 page |

---

## 📬 Contact & Fallback Behavior

- **Email**: `mailto:hello@nexora.dev` (the only contact mechanism; no backend form submission).
- **If JavaScript is disabled**: The site degrades gracefully — hero sections, navigation, and contact all work as static fallbacks. The 3D universe is skipped.
- **If WebGL is unavailable**: The home page renders as a static page with hero sections and no canvas.
- **If reduced motion is preferred**: The WebGL layer is unmounted; all animations respect the `motion-off` class and `prefers-reduced-motion`.
- **404 page**: Unknown project slugs land on `/_not-found` with `<meta name="robots" content="noindex">` and HTTP 404 status.

---

## 📄 License

The code in this repository is free to use and modify under the terms described in `package.json` / `tsconfig.json`. Font files (Manrope, Space Grotesk, JetBrains Mono) are under **SIL Open Font License, Version 1.1** — see `public/OFL.txt`. Project case-study content and sample persona data are placeholder material.

---

## 🔄 Roadmap (Parts 2–4)

This is Part 1 of a four-part process. Future parts will address:

- Part 2: Advanced 3D interactions (pointer manipulation, GIZMOs, spatial undo).
- Part 3: Server-side data integration (tRPC, real project data, CMS hooks).
- Part 4: Internationalization, analytics, and deployment pipeline enhancements.

---

*Built with Next.js 16.5.3, React 19.3.1, Tailwind CSS 4.3.3, shadcn/ui, Three.js 0.187.0, React Three Fiber 9.8.2, React Three Drei 10.7.9, React Three Postprocessing 6.39.6.*
</details>

## Portfolio video

See [the Nexora launch video brief](BRAG.md) for a reusable Codex prompt and a 20-second storyboard.

### Two-step verification for cloud admins

Deploy the updated sign-in and verification pages before applying `supabase/migrations/202701010001_admin_mfa.sql` to an existing installation. The migration requires Supabase Auth and the original administrator roles table. Enable TOTP enrollment and verification in Supabase Auth. Use Admin > Account > Set up authenticator, save the setup key in a trusted authenticator app and verify its six-digit code. Enrollment stays disabled until the database role check is installed. Existing admins without verified factors can still use their password. Verified admins need a second factor for dashboard access and recovery. Keep a secure recovery plan with the project owner. This flow applies to cloud accounts only.
