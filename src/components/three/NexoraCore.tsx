"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  Color,
  IcosahedronGeometry,
  type Mesh,
  type ShaderMaterial,
  type Texture,
} from "three";

import { coreFragmentShader, coreVertexShader } from "@/shaders/core";

interface NexoraCoreProps {
  detail: number;
  glowTexture: Texture;
}

/**
 * The centrepiece of the universe: a noise-displaced plasma sphere wrapped in
 * a faint geometric lattice, with layered additive glow sprites behind it.
 */
export function NexoraCore({ detail, glowTexture }: NexoraCoreProps) {
  const meshRef = useRef<Mesh>(null);
  const latticeRef = useRef<Mesh>(null);
  const materialRef = useRef<ShaderMaterial>(null);

  const geometry = useMemo(
    () => new IcosahedronGeometry(1.46, detail),
    [detail],
  );

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: 0.24 },
      uColorA: { value: new Color("#173f9e") },
      uColorB: { value: new Color("#7b3fe4") },
      uColorC: { value: new Color("#7af3ff") },
    }),
    [],
  );

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;
    const mesh = meshRef.current;
    const lattice = latticeRef.current;
    const material = materialRef.current;

    if (material) {
      material.uniforms.uTime.value = time;
    }

    if (mesh) {
      mesh.rotation.y += delta * 0.14;
      mesh.rotation.x = Math.sin(time * 0.17) * 0.1;
      mesh.rotation.z = Math.cos(time * 0.11) * 0.06;
      const pulse = 1 + Math.sin(time * 0.75) * 0.012;
      mesh.scale.setScalar(pulse);
    }

    if (lattice) {
      lattice.rotation.y -= delta * 0.055;
      lattice.rotation.x = time * 0.018;
    }
  });

  const blockPointer = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
  };

  return (
    <group>
      {/* Soft volumetric halo behind the core */}
      <sprite scale={[9.2, 9.2, 1]} position={[0, 0, -2.6]} renderOrder={-2}>
        <spriteMaterial
          map={glowTexture}
          color="#2563eb"
          transparent
          opacity={0.55}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <sprite scale={[6.4, 6.4, 1]} position={[0.2, -0.1, -1.9]} renderOrder={-1}>
        <spriteMaterial
          map={glowTexture}
          color="#8b5cf6"
          transparent
          opacity={0.42}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>

      {/* Plasma core */}
      <mesh
        ref={meshRef}
        geometry={geometry}
        onPointerOver={blockPointer}
        onClick={blockPointer}
      >
        <shaderMaterial
          ref={materialRef}
          vertexShader={coreVertexShader}
          fragmentShader={coreFragmentShader}
          uniforms={uniforms}
          toneMapped={false}
        />
      </mesh>

      {/* Faint geodesic lattice */}
      <mesh ref={latticeRef} scale={1.14} onPointerOver={blockPointer}>
        <icosahedronGeometry args={[1.46, 2]} />
        <meshBasicMaterial
          color="#8fefff"
          wireframe
          transparent
          opacity={0.085}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
