"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Float, Html } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import {
  AdditiveBlending,
  DoubleSide,
  type Group,
  type Texture,
} from "three";

import { projects } from "@/data/portfolio";

interface OrbitSystemProps {
  glowTexture: Texture;
}

const NODE_LAYOUT = projects.map((_, index) => {
  const radius = index % 2 === 0 ? 2.3 : 2.88;
  const angle = (index / projects.length) * Math.PI * 2 + 0.3;
  const y = ((index % 3) - 1) * 0.13;

  return {
    radius,
    position: [Math.cos(angle) * radius, y, Math.sin(angle) * radius] as [
      number,
      number,
      number,
    ],
  };
});

const SHARDS = [
  { position: [-3.15, 1.55, -0.6], size: 0.11, color: "#63e6ff", speed: 1.1 },
  { position: [3.35, 1.15, -1.2], size: 0.085, color: "#b4a2ff", speed: 1.35 },
  { position: [2.55, -2.05, 0.4], size: 0.1, color: "#ffc86b", speed: 1.2 },
  { position: [-2.65, -1.65, 0.2], size: 0.075, color: "#ff8fd0", speed: 1.5 },
  { position: [0.35, 2.55, -1.1], size: 0.12, color: "#7af3ff", speed: 1.05 },
  { position: [-0.45, -2.45, -0.9], size: 0.07, color: "#b4a2ff", speed: 1.6 },
] as const;

/**
 * Orbiting rings, floating shards and the six clickable project beacons that
 * turn the 3D core into a second, spatial navigation surface.
 */
export function OrbitSystem({ glowTexture }: OrbitSystemProps) {
  const router = useRouter();
  const orbitRef = useRef<Group>(null);
  const decorRef = useRef<Group>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const hoveredRef = useRef<number | null>(null);

  const nodeColors = useMemo(
    () => projects.map((project) => ({ accent: project.accent })),
    [],
  );

  useEffect(() => {
    hoveredRef.current = hovered;
    if (hovered === null) return;
    const previous = document.body.style.cursor;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = previous;
    };
  }, [hovered]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const orbit = orbitRef.current;
    const decor = decorRef.current;

    if (orbit) {
      // Slow down while a visitor is aiming at a beacon.
      const speed = hoveredRef.current === null ? 0.045 : 0.006;
      orbit.rotation.y += delta * speed;
      orbit.rotation.x = 0.3 + Math.sin(time * 0.11) * 0.035;
    }

    if (decor) {
      decor.rotation.y = time * 0.022;
      decor.rotation.x = Math.sin(time * 0.07) * 0.05;
    }
  });

  const handlePointerOver =
    (index: number) => (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      setHovered(index);
    };

  const handlePointerOut =
    (index: number) => (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation();
      setHovered((current) => (current === index ? null : current));
    };

  const handleClick =
    (slug: string) => (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation();
      router.push(`/projects/${slug}`);
    };

  return (
    <group>
      {/* Wide decorative orbital plane */}
      <group ref={decorRef} rotation={[0.1, 0, 0.04]}>
        <mesh rotation={[1.18, 0.3, 0.22]}>
          <torusGeometry args={[1.98, 0.0045, 6, 168]} />
          <meshBasicMaterial
            color="#63e6ff"
            transparent
            opacity={0.34}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh rotation={[0.72, 0.92, -0.42]}>
          <torusGeometry args={[3.42, 0.003, 6, 220]} />
          <meshBasicMaterial
            color="#b4a2ff"
            transparent
            opacity={0.24}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Interactive mission beacons share this tilted orbital plane */}
      <group ref={orbitRef} rotation={[0.3, 0.35, -0.18]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.3, 0.007, 8, 180]} />
          <meshBasicMaterial
            color="#63e6ff"
            transparent
            opacity={0.34}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.88, 0.005, 8, 200]} />
          <meshBasicMaterial
            color="#a78bfa"
            transparent
            opacity={0.3}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>

        {projects.map((project, index) => {
          const layout = NODE_LAYOUT[index];
          const isHovered = hovered === index;
          const accent = nodeColors[index].accent;

          return (
            <group key={project.slug} position={layout.position}>
              {/* Invisible, generous hit target for mouse and touch */}
              <mesh
                onPointerOver={handlePointerOver(index)}
                onPointerOut={handlePointerOut(index)}
                onClick={handleClick(project.slug)}
              >
                <sphereGeometry args={[0.26, 12, 12]} />
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              </mesh>

              {/* Glow */}
              <sprite scale={isHovered ? 0.95 : 0.68}>
                <spriteMaterial
                  map={glowTexture}
                  color={accent}
                  transparent
                  opacity={isHovered ? 0.95 : 0.66}
                  blending={AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </sprite>

              {/* Beacon nucleus */}
              <mesh scale={isHovered ? 1.35 : 1}>
                <sphereGeometry args={[0.07, 18, 18]} />
                <meshBasicMaterial color="#ffffff" toneMapped={false} />
              </mesh>
              <mesh scale={isHovered ? 1.35 : 1}>
                <sphereGeometry args={[0.105, 18, 18]} />
                <meshBasicMaterial
                  color={accent}
                  transparent
                  opacity={0.55}
                  blending={AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>

              {/* Targeting ring */}
              <mesh scale={isHovered ? 1.35 : 0.92}>
                <ringGeometry args={[0.165, 0.19, 40]} />
                <meshBasicMaterial
                  color={accent}
                  transparent
                  opacity={isHovered ? 0.95 : 0.38}
                  side={DoubleSide}
                  blending={AdditiveBlending}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>

              {isHovered ? (
                <Html
                  position={[0, 0.3, 0]}
                  center
                  zIndexRange={[20, 0]}
                  style={{ pointerEvents: "none" }}
                >
                  <div className="beacon-label">
                    <p
                      className="font-mono text-[0.58rem] tracking-[0.18em] uppercase"
                      style={{ color: project.accent }}
                    >
                      {project.category} · {project.year}
                    </p>
                    <p className="mt-1 font-display text-sm font-semibold text-white">
                      {project.title}
                    </p>
                    <p className="mt-0.5 text-[0.68rem] text-white/60">
                      Click to open mission →
                    </p>
                  </div>
                </Html>
              ) : null}
            </group>
          );
        })}
      </group>

      {/* Drifting crystal shards (Drei Float) */}
      {SHARDS.map((shard, index) => (
        <Float
          key={index}
          speed={shard.speed}
          rotationIntensity={1.15}
          floatIntensity={1.25}
          floatingRange={[-0.22, 0.22]}
        >
          <mesh position={shard.position} rotation={[index * 0.6, index * 0.9, 0]}>
            <octahedronGeometry args={[shard.size, 0]} />
            <meshBasicMaterial
              color={shard.color}
              transparent
              opacity={0.8}
              blending={AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}
