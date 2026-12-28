"use client";
import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ComponentRef } from "react";
import {
  Color,
  DataTexture,
  DoubleSide,
  LinearFilter,
  IcosahedronGeometry,
  MathUtils,
  SRGBColorSpace,
  Vector3,
  type Group,
  type Mesh,
} from "three";
import { orbitalSlots } from "@/lib/planet";
import type { Body, SceneProps } from "./UniverseCanvas";
import { Starfield } from "./Starfield";
import { SceneEffects } from "./SceneEffects";
import { BlackHole, BirthBurst, CosmicDust, NebulaLayer } from "./CosmicBackdrop3D";
import { DeviceModel } from "./DeviceModels";
type Props = SceneProps & { motion: boolean; onLoss: () => void };

// Bounded CPU pixel cache so GPU DataTextures stay cleanly disposed on unmount
// while repeat mounts skip expensive multi-octave turbulence math.
const pixelCache = new Map<string, Uint8Array>();
const MAX_CACHE_ENTRIES = 24;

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
  const key = `${id}:${p.base}:${p.land}:${p.style}:${n}`;
  let pixels = pixelCache.get(key);
  if (!pixels) {
    pixels = new Uint8Array(n * n * 2 * 4);
    const seed = Array.from(id).reduce((s, c) => s + c.charCodeAt(0), 0);
    const low = new Color(p.base),
      high = new Color(p.land),
      out = new Color();
    const octaves = n >= 128 ? 128 : 64;
    for (let j = 0; j < n; j++) {
      const lat = Math.PI * (j / n - 0.5),
        y = Math.sin(lat),
        r = Math.cos(lat);
      for (let i = 0; i < 2 * n; i++) {
        const a = (i * Math.PI) / n,
          x = Math.sin(a) * r,
          z = Math.cos(a) * r;
        let f = 0;
        for (let k = 1; k <= octaves; k *= 2) {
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
    if (pixelCache.size >= MAX_CACHE_ENTRIES) {
      const oldest = pixelCache.keys().next().value;
      if (oldest) pixelCache.delete(oldest);
    }
    pixelCache.set(key, pixels);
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
  // Render immediately at fast base resolution, then refine hero planet when idle.
  const baseRes = big ? 72 : 56;
  const targetRes = big ? 192 : 64;
  const bodyKey = `${id}:${base}:${land}:${style}`;
  const [refinedKey, setRefinedKey] = useState("");
  const res = refinedKey === bodyKey ? targetRes : baseRes;
  useEffect(() => {
    if (targetRes <= baseRes) return;
    let cancelled = false;
    const refine = () => {
      if (!cancelled) setRefinedKey(bodyKey);
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const handle = w.requestIdleCallback(refine, { timeout: 600 });
      return () => {
        cancelled = true;
        w.cancelIdleCallback?.(handle);
      };
    }
    const timer = window.setTimeout(refine, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [bodyKey, baseRes, targetRes]);
  const map = useMemo(
    () => terrain({ id, settings: { base, land, style } }, res),
    [id, base, land, style, res],
  );
  useEffect(() => () => map.dispose(), [map]);
  useFrame((_, dt) => {
    if (mesh.current)
      mesh.current.rotation.y += Math.min(dt, 0.05) * p.rotation;
  });
  return (
    <group rotation={[0.13, 0, 0.37]}>
      <mesh ref={mesh}>
        <sphereGeometry args={big ? [1, 80, 60] : [1, 36, 24]} />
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
          vertexShader="varying float rim; void main(){vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);rim=pow(clamp(1.-max(0.,dot(n,normalize(-v.xyz))),0.,1.),3.);gl_Position=projectionMatrix*v;}"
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
function Asteroid({ body, motion }: { body: Body; motion: boolean }) {
  const rock = useRef<Mesh>(null);
  const geometry = useMemo(() => {
    const shape = new IcosahedronGeometry(1, 3);
    const vertices = shape.getAttribute("position");
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i), y = vertices.getY(i), z = vertices.getZ(i);
      const r = 1 + 0.14 * Math.sin(7*x + 4*z) * Math.cos(9*y - z) + 0.06 * Math.sin(17*z + y);
      vertices.setXYZ(i, x*r*1.12, y*r*0.82, z*r);
    }
    shape.computeVertexNormals();
    return shape;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_,dt) => {
    if (rock.current && motion) rock.current.rotation.y += Math.min(dt, 0.05) * body.settings.rotation;
  });
  return <mesh ref={rock} geometry={geometry} rotation-z={0.4}>
    <meshStandardMaterial color={body.settings.base} emissive="#231b15" roughness={0.95} flatShading />
  </mesh>;
}

// Slow renderers keep the lightweight animated sky and render the 3D scene on interaction.
function AdaptiveRendering({ moving }: { moving: boolean }) {
  const {setDpr, setFrameloop, gl, invalidate} = useThree();
  useEffect(() => {
    const context = gl.getContext();
    const info = context.getExtension("WEBGL_debug_renderer_info");
    const software = info && /swiftshader|llvmpipe|software/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL));
    if (software) setDpr(0.5);
    setFrameloop("demand");
    if(!moving)return;
    const timer=window.setInterval(()=>{if(!document.hidden)invalidate()},software?160:33);
    return ()=>window.clearInterval(timer);
  }, [moving, gl, setDpr, setFrameloop, invalidate]);
  return null;
}

function System({
  bodies,
  focus,
  select,
  hero,
  center,
  device,
  deviceKind = "laptop",
  blackHole,
  intro,
  resetKey = 0,
  motion,
  onLoss,
}: Props) {
  const wide = useThree((s) => s.size.width > 520);
  const aspect = useThree((s) => s.size.width / Math.max(s.size.height, 1));
  const fit = Math.min(1, aspect / (device ? 1.18 : 1.32));
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const dragging = useRef(false);
  const manual = useRef(false);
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
  useEffect(() => {
    controlsRef.current?.reset();
  }, [resetKey, deviceKind]);
  useEffect(() => { manual.current = false; }, [focus, resetKey]);
  const aim = useRef(new Vector3());
  useFrame(({ camera, clock }, dt) => {
    const target = aim.current;
    const t = motion ? clock.elapsedTime : 0;
    const z = hero && bodies.length === 1 ? 6.4 : 7.8;
    const slots = orbitalSlots(bodies, t);
    groups.current.forEach((g, i) => {
      if (!g || bodies.length === 1 || !slots[i]) return;
      g.position.set(...slots[i]).multiplyScalar(fit);
    });
    if (dragging.current || manual.current) return;
    if (focus >= 0 && groups.current[focus] && bodies.length > 1) {
      const selected = groups.current[focus]!;
      target.set(
        selected.position.x,
        selected.position.y,
        selected.position.z + 2.9,
      );
      camera.position.lerp(target, motion && gl.getPixelRatio() > 0.6 ? 1 - Math.exp(-dt * 5) : 1);
      controlsRef.current?.target.lerp(
        selected.position,
        motion && gl.getPixelRatio() > 0.6 ? 1 - Math.exp(-dt * 5) : 1,
      );
      controlsRef.current?.update();
    } else if (intro && motion) {
      target.set(0, 0, z - Math.max(0, 3 - (performance.now() - start.current) / 1000));
      camera.position.lerp(target, 1 - Math.exp(-dt * 5));
    }
  });
  return (
    <>
      <AdaptiveRendering moving={!!motion} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enablePan={false}
        enableZoom={!hero}
        enableDamping
        dampingFactor={0.07}
        minDistance={3.2}
        maxDistance={12}
        minPolarAngle={0.25}
        maxPolarAngle={Math.PI - 0.25}
        onStart={() => {
          dragging.current = true;
          manual.current = true;
        }}
        onEnd={() => {
          dragging.current = false;
        }}
      />
      {bodies.length > 1 && !blackHole && !device && (
        <group scale={fit}>
          {center && <group scale={0.72}><World body={center} /></group>}
          {[0.62, 0.93, 1, 1.12].map((r, i) => (
            <mesh key={r} scale={[2.45*r, 1.85*r, 1]} rotation-x={0.12}>
              <ringGeometry args={[i === 2 ? 0.994 : 0.997, 1, 160]} />
              <meshBasicMaterial side={DoubleSide} color={i === 1 ? "#60edc1" : "#ffd183"} transparent opacity={i === 2 ? 0.75 : 0.32} depthWrite={false} />
            </mesh>
          ))}
        </group>
      )}
      <ambientLight intensity={0.28} />
      <directionalLight position={[-4, 3, 1]} color="#adffe5" intensity={2.1} />
      <directionalLight position={[5, 2, -1]} color="#ffcf84" intensity={5} />
      <directionalLight position={[3, 1, -2]} color="#00D9A3" intensity={4} />
      {gl.getPixelRatio()>0.6 && <NebulaLayer motion={motion} />}
      <CosmicDust count={wide ? 160 : 70} motion={motion} />
      <Starfield count={hero ? (wide ? 1450 : 720) : 550} />
      <BirthBurst active={!!intro && motion} />
      {device ? (
        <group scale={fit}><DeviceModel src={device} kind={deviceKind} motion={motion} /></group>
      ) : blackHole ? (
        <BlackHole motion={motion} scale={wide ? 1.0 : 0.78} />
      ) : (
        bodies.map((b, i) => (
          <group
            key={b.id}
            ref={(g) => {
              groups.current[i] = g;
            }}
            scale={(bodies.length === 1 ? 1.42 * Math.min(1, aspect) : 0.36 * fit) * b.settings.radius}
            onClick={(e) => {
              if (e.delta > 5) return;
              e.stopPropagation();
              manual.current = false;
              select(i);
            }}
          >
            {b.settings.symbol === "black-hole" ? (
              <BlackHole motion={motion} scale={0.51} />
            ) : b.settings.symbol === "asteroid" ? (
              <Asteroid body={b} motion={motion} />
            ) : <World body={b} big={bodies.length === 1} />}
          </group>
        ))
      )}
      {hero && motion && wide && gl.getPixelRatio()>0.6 && (intro || blackHole) && <SceneEffects />}
    </>
  );
}
export default function Atlas(props: Props) {
  return (
    <Canvas
      dpr={[0.75, 1.15]}
      frameloop="demand"
      camera={{ position: [0, 0, props.hero ? 6.4 : 7.8], fov: 44 }}
      gl={{ alpha: true, antialias: true }}
    >
      <System {...props} />
    </Canvas>
  );
}
