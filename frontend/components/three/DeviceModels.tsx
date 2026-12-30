"use client";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { CanvasTexture, SRGBColorSpace, type Group } from "three";

export type DeviceKind = "all" | "desktop" | "laptop" | "tablet" | "phone";

function ScreenTexture({ src }: { src: string }) {
  const source = useTexture(src);
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 512;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#080F1F";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const image = source.image as HTMLImageElement;
    const ratio = Math.max(canvas.width / image.width, canvas.height / image.height);
    ctx.drawImage(image, (canvas.width - image.width * ratio) / 2, 0, image.width * ratio, image.height * ratio);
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

export function DeviceModel({
  src,
  kind = "laptop",
  motion,
}: {
  src: string;
  kind?: DeviceKind;
  motion: boolean;
}) {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (group.current && motion) {
      group.current.rotation.y =
        -0.28 + Math.sin(clock.elapsedTime * 0.5) * 0.24;
    }
  });
  if (kind === "all") {
    return (
      <group ref={group} scale={0.76}>
        <group position={[0, 0.7, -0.7]}>
          <DeviceModel src={src} kind="desktop" motion={false} />
        </group>
        <group position={[-2.1, -0.68, 0.8]} scale={0.56} rotation-y={0.32}>
          <DeviceModel src={src} kind="laptop" motion={false} />
        </group>
        <group position={[2.42, -0.28, 0.5]} scale={0.61} rotation-y={-0.32}>
          <DeviceModel src={src} kind="tablet" motion={false} />
        </group>
        <group position={[1.55, -0.87, 1.25]} scale={0.4}>
          <DeviceModel src={src} kind="phone" motion={false} />
        </group>
      </group>
    );
  }
  if (kind === "desktop") {
    return (
      <group ref={group} scale={0.82} position={[0, 0.2, 0]}>
        <mesh>
          <boxGeometry args={[5.2, 3.1, 0.16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[4.95, 2.86]} />
          <ScreenTexture src={src} />
        </mesh>
        <mesh position={[0, -1.95, -0.1]}>
          <boxGeometry args={[0.52, 0.9, 0.22]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh position={[0, -2.38, 0.1]}>
          <boxGeometry args={[2.0, 0.1, 1.1]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.8} roughness={0.28} />
        </mesh>
      </group>
    );
  }
  if (kind === "tablet") {
    return (
      <group ref={group} scale={0.95} position={[0, 0.1, 0]}>
        <mesh>
          <boxGeometry args={[3.2, 4.1, 0.14]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0, 0.08]}>
          <planeGeometry args={[2.95, 3.82]} />
          <ScreenTexture src={src} />
        </mesh>
      </group>
    );
  }
  if (kind === "phone") {
    return (
      <group ref={group} scale={1.05} position={[0, 0.05, 0]}>
        <mesh>
          <boxGeometry args={[1.85, 3.65, 0.16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.09]}>
          <planeGeometry args={[1.68, 3.42]} />
          <ScreenTexture src={src} />
        </mesh>
      </group>
    );
  }
  return (
    <group ref={group} scale={0.88} position={[0, 0.3, 0]} rotation={[0.22, -0.35, 0]}>
      <Keyboard />
      <mesh>
        <boxGeometry args={[4.4, 2.8, 0.15]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <planeGeometry args={[4.2, 2.6]} />
        <ScreenTexture src={src} />
      </mesh>
      <mesh position={[0, -1.45, 1.2]}>
        <boxGeometry args={[4.5, 0.12, 2.6]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.72} roughness={0.32} />
      </mesh>
    </group>
  );
}
