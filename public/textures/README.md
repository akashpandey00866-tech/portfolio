# Textures

No static image textures are shipped with Part 1.

The 3D universe generates its assets at runtime:

- The soft glow sprite used by the shader core and mission beacons is created
  with the Canvas 2D API in `src/components/three/textures.ts`.
- The core surface, veins and fresnel lighting are computed in GLSL
  (`src/shaders/core.ts`).
- The starfield positions, sizes and twinkle phases are generated in GLSL
  (`src/shaders/starfield.ts`).

This keeps the initial network payload small and avoids licensing questions for
third-party texture packs. If you add textures later (for example HDR
environments or glTF materials), place them here and record their source and
license in this file.
