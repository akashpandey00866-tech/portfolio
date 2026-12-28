"use client";
import { useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  Color,
  CanvasTexture,
  DataTexture,
  DoubleSide,
  LinearFilter,
  MathUtils,
  SRGBColorSpace,
  Vector3,
  type Group,
  type Mesh,
} from "three";
import type { Body, SceneProps } from "./UniverseCanvas";
import { Starfield } from "./Starfield";
import { SceneEffects } from "./SceneEffects";
type Props = SceneProps & { motion: boolean; onLoss: () => void };

// Multi-octave turbulence sampled on a sphere keeps the longitude seam continuous.
function terrain(
  {
    settings: p,
    id,
  }: {
    id: string;
    settings: Pick<Body["settings"], "base" | "land" | "style">;
  },
  n: number,
) {
  const pixels = new Uint8Array(n * n * 2 * 4);
  const seed = Array.from(id).reduce((s, c) => s + c.charCodeAt(0), 0);
  const low = new Color(p.base),
    high = new Color(p.land),
    out = new Color();
  for (let j = 0; j < n; j++) {
    const lat = Math.PI * (j / n - 0.5),
      y = Math.sin(lat),
      r = Math.cos(lat);
    for (let i = 0; i < 2 * n; i++) {
      const a = (i * Math.PI) / n,
        x = Math.sin(a) * r,
        z = Math.cos(a) * r;
      let f = 0;
      for (let k = 1; k <= 128; k *= 2) {
        const w = k * 5;
        f +=
          (Math.sin(x * w + seed + f * 3) *
            Math.cos(y * w * 1.6 + z * w + f) *
            Math.sin(z * w - y * w + seed / k)) /
          Math.pow(k, 0.77);
      }
      f +=
        0.18 *
        Math.sin(44 * x + 6 * Math.sin(y * 13 + f * 3) + z * 13) *
        Math.cos(z * 36 + f * 5);
      const h =
        p.style === "gas"
          ? Math.sin(y * 35 + f * 4)
          : p.style === "rock"
            ? Math.abs(f) * 1.5 - 0.4
            : f;
      const t = MathUtils.clamp(0.19 + h * 0.79, 0, 1);
      out
        .copy(low)
        .lerp(high, t)
        .multiplyScalar(0.28 + t * 1.2)
        .convertLinearToSRGB();
      const b = (j * 2 * n + i) * 4;
      pixels[b] = Math.min(255, out.r * 255);
      pixels[b + 1] = Math.min(255, out.g * 255);
      pixels[b + 2] = Math.min(255, out.b * 255);
      pixels[b + 3] = 255;
    }
  }
  const map = new DataTexture(pixels, 2 * n, n);
  map.colorSpace = SRGBColorSpace;
  map.magFilter = map.minFilter = LinearFilter;
  map.needsUpdate = true;
  return map;
}
function World({ body, big = false }: { body: Body; big?: boolean }) {
  const p = body.settings,
    mesh = useRef<Mesh>(null);
  const { base, land, style } = p;
  const id = body.id;
  const map = useMemo(
    () => terrain({ id, settings: { base, land, style } }, big ? 320 : 96),
    [id, base, land, style, big],
  );
  useEffect(() => () => map.dispose(), [map]);
  useFrame((_, dt) => {
    if (mesh.current)
      mesh.current.rotation.y += Math.min(dt, 0.05) * p.rotation;
  });
  return (
    <group rotation={[0.13, 0, 0.37]}>
      <mesh ref={mesh}>
        <sphereGeometry args={[1, 80, 60]} />
        <meshStandardMaterial
          map={map}
          bumpMap={map}
          bumpScale={0.065}
          roughness={p.roughness}
          metalness={p.metal}
          emissive={p.base}
          emissiveIntensity={0.07}
        />
      </mesh>
      <mesh scale={1.025}>
        <sphereGeometry args={[1, 64, 40]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          uniforms={{
            tint: { value: new Color(p.land) },
            amount: { value: p.atmosphere },
          }}
          vertexShader="varying float rim; void main(){vec4 v=modelViewMatrix*vec4(position,1.);rim=pow(1.-max(0.,dot(normalMatrix*normal,normalize(-v.xyz))),3.);gl_Position=projectionMatrix*v;}"
          fragmentShader="varying float rim;uniform vec3 tint;uniform float amount;void main(){gl_FragColor=vec4(tint,rim*amount);}"
        />
      </mesh>
      {p.rings && (
        <group rotation={[1.18, 0, 0]}>
          {Array.from({ length: 16 }, (_, i) => (
            <mesh key={i}>
              <ringGeometry
                args={[
                  1.21 + i * 0.035,
                  1.21 +
                    i * 0.035 +
                    (i === 9 ? 0.004 : i % 4 === 0 ? 0.014 : 0.035),
                  144,
                ]}
              />
              <meshStandardMaterial
                color={i % 3 ? p.gold : "#F5D78E"}
                metalness={0.82}
                roughness={0.24}
                side={DoubleSide}
                emissive={p.gold}
                emissiveIntensity={
                  i % 4 === 0 ? 1.25 : 0.36 + Math.sin(i * 1.6) * 0.22
                }
              />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
function Screen({ src }: { src: string }) {
  const source = useTexture(src);
  // Give SVG artwork a concrete raster size before uploading it to WebGL.
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 800;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#080F1F";
    ctx.fillRect(0, 0, 1200, 800);
    ctx.drawImage(source.image as HTMLImageElement, 0, 0, 1200, 800);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, [source]);
  useEffect(() => () => map.dispose(), [map]);
  return <meshBasicMaterial map={map} toneMapped={false} />;
}
function Keyboard() {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 520;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#8191a3";
    ctx.fillRect(0, 0, 900, 520);
    ctx.fillStyle = "#111920";
    for (let j = 0; j < 5; j++)
      for (let i = 0; i < 14; i++) {
        ctx.beginPath();
        ctx.roundRect(32 + i * 60, 28 + j * 60, 54, 52, 7);
        ctx.fill();
      }
    ctx.fillStyle = "#657586";
    ctx.fillRect(310, 340, 280, 155);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.38, 1.2]}>
      <planeGeometry args={[4.47, 2.57]} />
      <meshBasicMaterial map={map} />
    </mesh>
  );
}
function System({
  bodies,
  focus,
  select,
  hero,
  device,
  intro,
  motion,
  onLoss,
}: Props) {
  const wide = useThree((s) => s.size.width > 520);
  const laptop = useRef<Group>(null);
  const gl = useThree((s) => s.gl),
    groups = useRef<(Group | null)[]>([]),
    start = useRef(0);
  useEffect(() => {
    const c = gl.domElement;
    c.addEventListener("webglcontextlost", onLoss);
    return () => c.removeEventListener("webglcontextlost", onLoss);
  }, [gl, onLoss]);
  useEffect(() => {
    start.current = performance.now();
  }, [intro]);
  const aim = useRef(new Vector3());
  useFrame(({ camera, clock }, dt) => {
    if (laptop.current && motion)
      laptop.current.rotation.y =
        -0.35 + Math.sin(clock.elapsedTime * 0.55) * 0.32;
    const target = aim.current;
    const t = motion ? clock.elapsedTime : 0;
    const z = hero && bodies.length === 1 ? 6.4 : 7.8;
    groups.current.forEach((g, i) => {
      if (!g) return;
      const p = bodies[i]?.settings;
      if (!p || bodies.length === 1) return;
      const a =
        (i * 2 * Math.PI) / bodies.length + Math.sin(t * p.speed) * 0.12;
      g.position.set(
        2.22 * Math.cos(a) * p.distance,
        1.78 * Math.sin(a),
        Math.sin(a * 2) * 0.45,
      );
    });
    const selected = groups.current[focus];
    target.set(0, 0, z);
    if (selected && bodies.length > 1)
      target.set(
        selected.position.x,
        selected.position.y,
        selected.position.z + 2.9,
      );
    if (intro && motion)
      target.z -= Math.max(0, 3 - (performance.now() - start.current) / 1000);
    camera.position.lerp(target, motion ? 1 - Math.exp(-dt * 5) : 1);
  });
  return (
    <>
      {bodies.length > 1 && (
        <mesh scale={[2.22, 1.78, 1]} position={[0, 0, -0.54]}>
          <ringGeometry args={[0.997, 1, 160]} />
          <meshBasicMaterial color="#D4AF37" transparent opacity={0.48} />
        </mesh>
      )}
      <ambientLight intensity={0.28} />
      <directionalLight position={[-4, 3, 1]} color="#adffe5" intensity={2.1} />
      <directionalLight position={[5, 2, -1]} color="#ffcf84" intensity={5} />
      <directionalLight position={[3, 1, -2]} color="#00D9A3" intensity={4} />
      <Starfield count={hero ? 1450 : 550} />
      {device ? (
        <group
          ref={laptop}
          scale={0.88}
          position={[0, 0.3, 0]}
          rotation={[0.22, -0.35, 0]}
        >
          <Keyboard />
          <mesh>
            <boxGeometry args={[4.4, 2.8, 0.15]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
          <mesh position={[0, 0, 0.09]}>
            <planeGeometry args={[4.2, 2.6]} />
            <Screen src={device} />
          </mesh>
          <mesh position={[0, -1.45, 1.2]}>
            <boxGeometry args={[4.5, 0.12, 2.6]} />
            <meshStandardMaterial color="#94A3B8" />
          </mesh>
        </group>
      ) : (
        bodies.map((b, i) => (
          <group
            key={b.id}
            ref={(g) => {
              groups.current[i] = g;
            }}
            scale={(bodies.length === 1 ? 1.42 : 0.37) * b.settings.radius}
            onClick={(e) => {
              e.stopPropagation();
              select(i);
            }}
          >
            <World body={b} big={bodies.length === 1} />
          </group>
        ))
      )}
      {hero && motion && wide && <SceneEffects />}
    </>
  );
}
export default function Atlas(props: Props) {
  return (
    <Canvas
      dpr={[1, 1.4]}
      frameloop={props.motion ? "always" : "demand"}
      camera={{ position: [0, 0, props.hero ? 6.4 : 7.8], fov: 44 }}
      gl={{ alpha: true, antialias: true }}
    >
      <System {...props} />
    </Canvas>
  );
}
