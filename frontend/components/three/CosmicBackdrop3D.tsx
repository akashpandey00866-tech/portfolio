"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  type ShaderMaterial,
} from "three";

const DISK_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DISK_FRAG = `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float angle = atan(p.y, p.x);
    float band = smoothstep(0.34, 0.42, r) * (1.0 - smoothstep(0.62, 0.98, r));
    float swirl = 0.65 + 0.35 * sin(angle * 8.0 + r * 24.0 - uTime * 2.2);
    float streak = 0.55 + 0.45 * sin(r * 52.0 - uTime * 1.4);
    vec3 inner = vec3(1.0, 0.88, 0.56);
    vec3 mid = vec3(0.83, 0.68, 0.22);
    vec3 outer = vec3(0.0, 0.65, 0.48);
    vec3 col = mix(inner, mid, smoothstep(0.36, 0.65, r));
    col = mix(col, outer, smoothstep(0.68, 0.95, r));
    float alpha = band * swirl * streak * 0.92;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const NEBULA_FRAG = `
  uniform float uTime;
  varying vec2 vUv;
  float wave(vec2 p, float t) {
    return sin(p.x * 3.1 + t) * cos(p.y * 2.7 - t * 0.7) * 0.5 + 0.5;
  }
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p * vec2(0.85, 1.15));
    float n1 = wave(p * 1.6 + vec2(0.2, -0.1), uTime * 0.12);
    float n2 = wave(p * 3.2 - vec2(n1 * 0.8, 0.4), -uTime * 0.09);
    float cloud = smoothstep(0.92, 0.2, d) * (0.35 + 0.65 * n1 * n2);
    float edgeX = smoothstep(1.0, 0.62, abs(p.x));
    float edgeY = smoothstep(1.0, 0.62, abs(p.y));
    cloud *= edgeX * edgeY;
    vec3 emerald = vec3(0.0, 0.85, 0.64);
    vec3 deep = vec3(0.024, 0.306, 0.231);
    vec3 col = mix(deep, emerald, n2 * 0.55);
    gl_FragColor = vec4(col, cloud * 0.14);
  }
`;

export function BlackHole({
  motion,
  scale = 1,
}: {
  motion: boolean;
  scale?: number;
}) {
  const diskRef = useRef<ShaderMaterial>(null);
  const lensRef = useRef<ShaderMaterial>(null);
  const diskUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const lensUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame((_, dt) => {
    if (!motion) return;
    const step = Math.min(dt, 0.05);
    if (diskRef.current) diskRef.current.uniforms.uTime.value += step;
    if (lensRef.current) lensRef.current.uniforms.uTime.value += step * 0.7;
  });

  return (
    <group scale={scale} rotation={[0.28, -0.2, -0.18]}>
      {/* Event horizon */}
      <mesh>
        <sphereGeometry args={[0.92, 48, 36]} />
        <meshBasicMaterial color="#020305" />
      </mesh>
      {/* Golden photon ring / lensing halo */}
      <mesh>
        <ringGeometry args={[0.92, 1.06, 96]} />
        <meshBasicMaterial
          color="#F5D78E"
          transparent
          opacity={0.78}
          side={DoubleSide}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      {/* Tilted vertical lensing arc */}
      <mesh rotation={[0.15, 0.1, 0]} scale={[1.05, 1.24, 1]}>
        <planeGeometry args={[3.4, 3.4]} />
        <shaderMaterial
          ref={lensRef}
          vertexShader={DISK_VERT}
          fragmentShader={DISK_FRAG}
          uniforms={lensUniforms}
          transparent
          depthWrite={false}
          side={DoubleSide}
          blending={AdditiveBlending}
        />
      </mesh>
      {/* Primary horizontal accretion disk */}
      <mesh rotation={[1.28, 0, 0]} scale={[1.38, 1.38, 1]}>
        <planeGeometry args={[4.4, 4.4]} />
        <shaderMaterial
          ref={diskRef}
          vertexShader={DISK_VERT}
          fragmentShader={DISK_FRAG}
          uniforms={diskUniforms}
          transparent
          depthWrite={false}
          side={DoubleSide}
          blending={AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

export function NebulaLayer({ motion }: { motion: boolean }) {
  const matRef = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame((_, dt) => {
    if (motion && matRef.current) {
      matRef.current.uniforms.uTime.value += Math.min(dt, 0.05);
    }
  });
  return (
    <mesh position={[0, 0.2, -6.5]} scale={[22, 14, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={DISK_VERT}
        fragmentShader={NEBULA_FRAG}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

export function CosmicDust({
  count = 160,
  motion = true,
}: {
  count?: number;
  motion?: boolean;
}) {
  const ref = useRef<import("three").Points>(null);
  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const a = i * 2.39996;
      const r = 1.6 + ((i * 73) % 100) * 0.045;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (((i * 37) % 100) / 100 - 0.5) * 5.2;
      pos[i * 3 + 2] = -0.8 - (((i * 53) % 100) / 100) * 4.5;
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    return geo;
  }, [count]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock }) => {
    if (ref.current && motion) {
      ref.current.rotation.z = clock.elapsedTime * 0.015;
      ref.current.position.y = Math.sin(clock.elapsedTime * 0.25) * 0.12;
    }
  });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        color="#00D9A3"
        size={0.045}
        transparent
        opacity={0.45}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

export function BirthBurst({ active }: { active: boolean }) {
  const ref = useRef<import("three").Points>(null);
  const start = useRef(0);
  const count = 240;
  const { geometry, origins } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const orig = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = i * 2.39996;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const r = 4.2 + ((i * 19) % 24) * 0.08;
      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);
      orig[i * 3] = pos[i * 3] = x;
      orig[i * 3 + 1] = pos[i * 3 + 1] = y;
      orig[i * 3 + 2] = pos[i * 3 + 2] = z;
    }
    const geo = new BufferGeometry();
    geo.setAttribute("position", new BufferAttribute(pos, 3));
    return { geometry: geo, origins: orig };
  }, []);
  useEffect(() => {
    start.current = performance.now();
  }, [active]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(() => {
    if (!active || !ref.current) return;
    const t = Math.min(1, (performance.now() - start.current) / 2600);
    const ease = 1 - Math.pow(1 - t, 3);
    const attr = geometry.getAttribute("position") as BufferAttribute;
    const arr = attr.array as Float32Array;
    for (let i = 0; i < count; i++) {
      const scale = 1 - ease * 0.92;
      arr[i * 3] = origins[i * 3] * scale;
      arr[i * 3 + 1] = origins[i * 3 + 1] * scale;
      arr[i * 3 + 2] = origins[i * 3 + 2] * scale;
    }
    attr.needsUpdate = true;
  });
  if (!active) return null;
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        color="#F5D78E"
        size={0.075}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
