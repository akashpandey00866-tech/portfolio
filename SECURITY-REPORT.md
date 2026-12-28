# Security verification

| Control | Status | Evidence |
|---|---|---|
| No-JS contact transport | Implemented and verified | POST form, same-origin URL check, bounded urlencoded body, field validation, empty honeypot and fixed redirect codes in app/inquiry/route.ts. tests/browser.mjs submitted a synthetic brief without JavaScript and checked the failure redirect |
| Database delivery and confirmation | Implemented but unverified | Service client is restricted to server code. Only a successful insert issues the received redirect. The query code is display feedback, not proof of delivery. Do not log request bodies at a reverse proxy |
| Secrets | Implemented and verified | .gitignore excludes .env* except .env.example, which contains blank keys. No administrator credentials or real tokens were supplied |
| Authorization | Partially implemented | SSR cookie refresh, getUser and is_admin in src/lib/supabase/server.ts and proxy.ts. No local bypass. Anonymous routes redirect in Chrome. Admin login requires URL, anon key and server secret for rate limiting |
| SQL authorization | Implemented and verified | tests/db.mjs runs the migration in isolated PostgreSQL. Anonymous inquiry read and unauthorized project writes denied. Draft and archived project and file rows hidden. Authenticated role granted by synthetic auth.uid for successful CRUD. Storage service itself remains untested |
| Rate limits | Partially implemented | SQL consume tested at threshold. Five inquiries or twelve login/recovery attempts per ten minutes per configured bucket. HMAC of the trusted client header or a shared fallback. Configure Auth provider rate limits separately. Local signup disabled, hosted signup must also be disabled |
| Files and embeds | Partially implemented | Private bucket, 5 MiB per upload, randomized names, decoded and re-encoded raster files, PDF content type and signature check, download disposition. Only publish trusted PDFs. HTTPS demo links use a sandboxed opt-in frame and no referrer. Embedding restrictions are respected |
| CSV | Implemented but unverified | src/lib/validation.ts quotes cells and prefixes formula-like text. Unit check for formula prefix. Export requires admin and omits notes |
| External configuration | Blocked by external configuration | No live Supabase, confirmed role, provider mail setup or authorized demo URL supplied |

Admin pages intentionally have no public navigation or WebGL shell. Login screenshots are in test-output/. No production data was queried. A passing dependency scan is not a penetration test. Before launch validate recovery, revocation, exact provider grants, authorized media reads, file deletion failures and spam handling on an isolated Supabase project. Configure retention for inquiries and backups before collecting personal information.
