"use client";

import { useEffect, useMemo } from "react";
import { Canvas, useThree } from "@react-three/fiber";

import { CameraRig } from "@/components/three/CameraRig";
import { NexoraCore } from "@/components/three/NexoraCore";
import { OrbitSystem } from "@/components/three/OrbitSystem";
import { SceneEffects } from "@/components/three/SceneEffects";
import { Starfield } from "@/components/three/Starfield";
import { createGlowTexture } from "@/components/three/textures";

interface CoreLayout {
  position: [number, number, number];
  scale: number;
  stage: boolean;
  mobile: boolean;
  compact: boolean;
}

function getCoreLayout(width: number, height: number): CoreLayout {
  const aspect = width / Math.max(1, height);
  const mobile = width < 640;
  const compact = width < 1024;

  // Half of the visible world width at z = 0 (camera fov 44°, z ≈ 9.5).
  const halfWidth = 3.84 * aspect;

  if (mobile) {
    return {
      position: [0, 2.9, -1.6],
      scale: 0.54,
      stage: true,
      mobile: true,
      compact: true,
    };
  }

  if (aspect < 1.15) {
    // Portrait tablets: keep the core as a stage above the copy.
    return {
      position: [0.3, 2.7, -1.5],
      scale: 0.66,
      stage: true,
      mobile: false,
      compact,
    };
  }

  // Landscape layouts: core sits to the right of the hero copy.
  return {
    position: [
      Math.max(1.85, Math.min(3.25, halfWidth - 3.1)),
      0.12,
      -1,
    ],
    scale: compact ? 0.74 : 0.95,
    stage: false,
    mobile: false,
    compact,
  };
}

function SceneContents() {
  const size = useThree((state) => state.size);
  const layout = getCoreLayout(size.width, size.height);

  const glowTexture = useMemo(() => createGlowTexture(), []);
  useEffect(() => {
    return () => glowTexture.dispose();
  }, [glowTexture]);

  const starCount = layout.mobile ? 1300 : layout.compact ? 1900 : 2600;
  const coreDetail = layout.mobile ? 20 : layout.compact ? 26 : 32;

  return (
    <>
      <Starfield count={starCount} />

      <group position={layout.position} scale={layout.scale}>
        <NexoraCore detail={coreDetail} glowTexture={glowTexture} />
        <OrbitSystem glowTexture={glowTexture} />
      </group>

      <CameraRig
        compact={layout.compact}
        mobile={layout.mobile}
        stage={layout.stage}
      />

      {layout.compact ? null : <SceneEffects />}
    </>
  );
}

/**
 * The WebGL universe. Loaded with `ssr: false` by <UniverseCanvas /> so the
 * Three.js bundle never ships in the initial server-rendered payload.
 */
export function UniverseScene() {
  return (
    <Canvas
      flat
      dpr={[1, 1.65]}
      camera={{ fov: 44, near: 0.1, far: 90, position: [0, 0.05, 9.5] }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <SceneContents />
    </Canvas>
  );
}
