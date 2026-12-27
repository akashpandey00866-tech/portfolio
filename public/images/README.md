# Images

`public/images/projects/` contains the six hand-authored SVG cover artworks used
by the mission cards and case-study pages:

- `aether-studio.svg`
- `lumen-commerce.svg`
- `orbit-analytics.svg`
- `sonic-atlas.svg`
- `relay-queue.svg`
- `paperplane.svg`

They are original abstract vector illustrations created for this project and
depend on no external images, stock photography, icon packs or paid assets.
They are loaded with `next/image` (`unoptimized` because they are already
lightweight vectors and the project avoids a mandatory image-optimisation
service).

The social sharing image is generated at build time by
`app/opengraph-image.tsx` using Next.js `ImageResponse`.
