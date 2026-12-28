# Local verification results

Tested in the existing Windows workspace with Node 24.14.1, Next.js 16.5.3 and headless Chrome. Production server bound to localhost port 3300 and stopped by the test harness. No production database was used.

| Check | Status | Observed evidence |
|---|---|---|
| npm run build | Implemented and verified | Next production compilation, TypeScript and 9 build-time pages completed. Public catalog and admin routes are rendered on demand |
| npm run typecheck and npm run lint | Implemented and verified | Successful TypeScript and ESLint runs |
| npm audit | Implemented and verified | 0 known vulnerabilities reported by npm at audit time. npm install warned about ESLint plugin peer ranges |
| npm test | Implemented and verified | tests/unit.mjs validated inquiry constraints, honeypot, spreadsheet formula escaping, deterministic planets and color rejection. Node warned about automatic module type detection |
| PostgreSQL | Implemented and verified | tests/db.mjs executed the migration in PGlite. Tested anonymous and non-admin restrictions, admin CRUD, published visibility, archived assets, architecture, transaction rollback, rate-limit threshold, inquiry insert, private resume and hidden child rows after unpublish |
| npm run test:browser | Implemented and verified | tests/browser.mjs passed against the local production server with sample data. Mobile menu, command dialog, map, reset, galaxy selection, simulated context loss, persistent motion and professional settings, title filtering, presentation dialog, device canvas, reduced motion and unavailable WebGL fallback |
| HTTP and privacy | Implemented and verified | Six case studies returned 200, sitemap included Aether Studio, unknown project returned 404. All protected dashboard targets and CSV export led to login. JavaScript-disabled synthetic submission returned unavailable without including the brief or email in the URL |
| Accessibility | Partially implemented | Initial axe run flagged logo and shortcut naming. Final test-output/axe.json contained zero violations on the filtered professional homepage. No full assistive-technology audit |
| Viewports and performance | Partially implemented | test-output/metrics.json and VISUAL-FIDELITY-REPORT.md. Zero measured horizontal overflow across seven widths. The initial desktop navigation reported DOMContentLoaded at 446 ms. Other sizes reused that page. No Lighthouse score, device benchmark or field Core Web Vitals |
| Device screenshot | Implemented and verified | A canvas presence assertion alone missed a black SVG texture. Separate tests/device.mjs captures the centered view under reduced motion. After explicit SVG rasterization, visual inspection confirmed the Aether cover and keyboard in test-output/device.png |
| Live administrator workflow, Storage API, password recovery, inquiry confirmation, publishing and iframe | Blocked by external configuration | No provisioned isolated Supabase, confirmed administrator, Docker runtime or authorized demo was available. SQL tests substitute auth and storage tables. They do not run GoTrue, PostgREST or Storage HTTP services |

Reproduction commands and environment names are in README.md. The browser suite checks sample routes only. Screenshot paths are local and ignored by Git. The full browser run preceded the final laptop texture adjustment, which has a dedicated production browser check.
