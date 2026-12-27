# Self-hosted fonts

These fonts are served locally from `public/fonts` so the portfolio does not
depend on Google Fonts, a paid font service or a third-party CDN at runtime.

| File | Family | Weights | Source |
| --- | --- | --- | --- |
| `manrope-latin-var.woff2` | Manrope | 400–800 | [Fontsource — Manrope](https://fontsource.org/fonts/manrope) / [upstream](https://github.com/sharanda/manrope) |
| `space-grotesk-latin-var.woff2` | Space Grotesk | 400–700 | [Fontsource — Space Grotesk](https://fontsource.org/fonts/space-grotesk) / [upstream](https://github.com/floriankarsten/space-grotesk) |
| `jetbrains-mono-latin-var.woff2` | JetBrains Mono | 400–700 | [Fontsource — JetBrains Mono](https://fontsource.org/fonts/jetbrains-mono) / [upstream](https://github.com/JetBrains/JetBrainsMono) |

All three families are released under the **SIL Open Font License, Version
1.1**. The `.woff2` files are the Latin variable subsets distributed by
Fontsource. The full license text is in [`OFL.txt`](./OFL.txt).

Copyright notices:

- **Manrope** — Copyright 2018 The Manrope Project Authors
  (https://github.com/sharanda/manrope)
- **Space Grotesk** — Copyright 2018 The Space Grotesk Project Authors
  (https://github.com/floriankarsten/space-grotesk)
- **JetBrains Mono** — Copyright 2020 The JetBrains Mono Project Authors
  (https://github.com/JetBrains/JetBrainsMono)

The font files are loaded via `@font-face` rules in `src/styles/globals.css`.
Manrope and Space Grotesk are preloaded in `app/layout.tsx`.
