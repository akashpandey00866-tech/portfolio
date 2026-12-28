# Visual fidelity and browser evidence

**Partially implemented.** The visual target is the supplied emerald and gold palette and the text of the earlier Part 2 brief. No separate image reference was available, so image-to-image comparison is **blocked by external configuration**. No fidelity score is assigned.

The Next.js production server ran on localhost port 3300. tests/browser.mjs used headless Chrome with software WebGL. Each viewport is a resize of the same page. Native touch devices, hardware frame rate and GPU memory were not measured.

| Viewport | Screenshot | Horizontal overflow |
|---|---|---|
| 1920 × 1080 | [Desktop](test-output/home-1920.png) | 0 px |
| 1440 × 900 | [Desktop](test-output/home-1440.png) | 0 px |
| 1366 × 768 | [Laptop](test-output/home-1366.png) | 0 px |
| 912 × 1368 | [Portrait](test-output/home-912.png) | 0 px |
| 768 × 1024 | [Tablet](test-output/home-768.png) | 0 px |
| 390 × 844 | [Phone](test-output/home-390.png) | 0 px |
| 360 × 800 | [Compact phone](test-output/home-360.png) | 0 px |

Implemented and verified in src/styles/portfolio.css, src/styles/globals.css, src/components/sections/hero.tsx and src/components/three/Atlas.tsx. The first mobile capture put the planet below the main content. The revised portrait composition puts the planet above the title, while landscape keeps copy on the left. The revised laptop capture fits the orbit controls in the viewport. The gold bands can show aliasing on software rendering. The fixed mode control can cover content as the page scrolls.

Additional local captures include [orbital navigation](test-output/orbit.png), [project selection](test-output/galaxy.png), [filtered projects](test-output/projects.png), [client presentation](test-output/presentation.png), [device](test-output/device.png), [login](test-output/login.png) and [mobile login](test-output/login-mobile.png). The login capture shows the unconfigured state. Authenticated dashboard views and live demos require external configuration. No authenticated or live-preview image was fabricated.

Use README.md to reproduce the captures. The ignored test-output directory is local evidence and is overwritten on each run.
