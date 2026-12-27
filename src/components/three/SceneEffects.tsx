"use client";

import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";

/**
 * Desktop-only postprocessing stack. Compact and touch devices skip the
 * composer entirely and rely on additive sprites for glow, which keeps the
 * main thread and GPU cool.
 */
export function SceneEffects() {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        intensity={0.9}
        luminanceThreshold={0.34}
        luminanceSmoothing={0.3}
        mipmapBlur
        radius={0.72}
      />
      <Vignette eskil={false} offset={0.22} darkness={0.74} />
    </EffectComposer>
  );
}
