# Portfolio architecture

## Start here

Use Node 24 from the repository root. Run `npm ci` on a fresh checkout. Copy the variable names from `.env.example` into your private `.env.local` and use the setup section in the [README](../README.md) for your chosen mode.

| Mode | Start | Data |
| --- | --- | --- |
| Supabase | `npm run frontend` | Configured Supabase database, Auth and Storage |
| Local editing | `npm run backend` in one terminal and `npm run frontend` in another | Files under `.nexora-local/` |
| Sample preview | `npm run dev` without Supabase settings and with sample mode enabled | Built-in portfolio data |

Local editing requires the local account setup from the README, sample mode enabled and cloud settings unset. Open `http://127.0.0.1:3310`. The local API listens on loopback port 3311. The frontend server forwards requests. Supabase mode uses the Next server directly.

## Where changes belong

| Path | Responsibility |
| --- | --- |
| `app/(public)/` | Public URLs and server-rendered page composition |
| `app/admin/actions/` | Server actions for auth, cloud content, the homepage and local editing |
| `app/admin/editor-form.tsx` | Editor submission, feedback and cross-tab updates |
| `frontend/components/admin/` | Shared dashboard controls, navigation, reports and presentation |
| `src/config/` | Browser-safe settings, private server settings and loopback constants |
| `src/lib/admin/` | Project title and URL state transitions, and readable save errors |
| `src/lib/catalog.ts` | Builds the public view from the selected data source |
| `src/lib/api.ts` | Next server adapter for the loopback API |
| `backend/http/` | Local endpoint registry, request validation, media responses and error mapping |
| `backend/*.ts` | Local account, portfolio and file operations |
| `supabase/migrations/` | Database tables, policies and functions |
| `tests/` | Unit, database, browser and build checks |

Use kebab-case filenames, PascalCase React components and camelCase functions. Keep framework filenames such as `page.tsx` and `route.ts`. Shared UI belongs under `frontend/components/`. Modules imported by the standalone Node backend need explicit TypeScript extensions and relative imports.

## Save and refresh

Cloud writes run through an authenticated server action. Project edits use the database function `save_project`. After a successful cloud content write, call `invalidatePortfolio()` from `src/lib/portfolio-cache.ts`. It expires the public catalog tag and revalidates the layout. The public catalog has a 60-second revalidation interval. EditorForm also notifies open public tabs through BroadcastChannel when available. Session and private data stay outside that cache.

The project name reducer derives a URL from the title until the editor supplies a custom URL. Clearing that field restores automatic naming. The save controls read pending status from the closest editor provider or native form status. Keep transient state near the form and persisted data in the chosen backend.

## Add a local API operation

1. Put the operation in its domain module under `backend/`. Validate form values and use `InputError` for expected input errors.
2. Register a method and path in `backend/http/handlers.ts` with an explicit access level. Use admin access for editing operations. Public reads must filter unpublished records.
3. Add a typed wrapper using `src/lib/api.ts`. For binary responses use `request()` and define delivery in `backend/http/media.ts`.
4. Cover success and error paths in `tests/structure.mjs`. Add a corresponding authenticated Next action if the operation must also work in cloud mode.

The router checks host, origin, adapter header and access before processing forms. The body limit is 6 MiB. Invalid requests return 400, missing sessions 401, unknown paths 404 and oversized bodies 413. Unexpected failures return 500 without internal details. The health endpoint is `GET /health`.

## Verification

- `npm test` runs state, routing, upload, password and isolated Postgres tests.
- `npm run typecheck` and `npm run lint` check source consistency.
- `npm run build` generates a production build. In cloud mode, run `node tests/client-config.mjs` afterward to check browser assets.
- `npm run test:studio` checks admin presentation in Chrome.
- `node tests/frontend-upload.mjs` requires a local-mode production build, Chrome and free ports 3310 and 3311. It creates a disposable account and tests uploads and removal. Rebuild with your normal settings before starting production.
