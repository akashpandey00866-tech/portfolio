"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  type Group,
  type ShaderMaterial,
} from "three";

import {
  starfieldFragmentShader,
  starfieldVertexShader,
} from "@/shaders/starfield";
import { universeScroll } from "@/lib/universe-scroll";

const STAR_TINTS = [
  "#f2f6ff",
  "#dfeaff",
  "#b9dcff",
  "#a9c8ff",
  "#c5b4ff",
  "#8fe9ff",
  "#ffe2bd",
];

/** Small deterministic PRNG so the star layout is identical on every visit. */
function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildStarGeometry(count: number) {
  const random = mulberry32(20261228);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const scales = new Float32Array(count);
  const phases = new Float32Array(count);

  for (let index = 0; index < count; index += 1) {
    const i3 = index * 3;

    // Distribute stars through a wide, deep volume behind the core.
    positions[i3] = (random() - 0.5) * 42;
    positions[i3 + 1] = (random() - 0.5) * 26;
    positions[i3 + 2] = -3 - random() * 24;

    const tint = STAR_TINTS[Math.floor(random() * STAR_TINTS.length)];
    const color = new Color(tint);
    const brightness = 0.55 + random() * 0.6;
    colors[i3] = color.r * brightness;
    colors[i3 + 1] = color.g * brightness;
    colors[i3 + 2] = color.b * brightness;

    // A few stand-out stars, most are fine dust.
    scales[index] =
      random() > 0.94 ? 1.7 + random() * 0.9 : 0.5 + random() * 0.8;
    phases[index] = random();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("aColor", new BufferAttribute(colors, 3));
  geometry.setAttribute("aScale", new BufferAttribute(scales, 1));
  geometry.setAttribute("aPhase", new BufferAttribute(phases, 1));

  return geometry;
}

export function Starfield({ count = 2400 }: { count?: number }) {
  const groupRef = useRef<Group>(null);
  const materialRef = useRef<ShaderMaterial>(null);

  const geometry = useMemo(() => buildStarGeometry(count), [count]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uSize: { value: 27 },
    }),
    [],
  );

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const material = materialRef.current;
    const group = groupRef.current;

    if (material) {
      material.uniforms.uTime.value = time;
      material.uniforms.uPixelRatio.value = Math.min(state.viewport.dpr, 2);
    }

    if (group) {
      group.rotation.y = time * 0.007 + universeScroll.progress * 0.4;
      group.rotation.x = Math.sin(time * 0.035) * 0.025;
      group.position.y = universeScroll.hero * 0.55;
      group.position.x = state.pointer.x * -0.25;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={materialRef}
          vertexShader={starfieldVertexShader}
          fragmentShader={starfieldFragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}
