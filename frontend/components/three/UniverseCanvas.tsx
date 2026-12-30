"use client";
import {
  Component,
  useState,
  useRef,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { useExperience } from "@/components/providers/experience-provider";
import { useProfessional } from "@/components/mode";
import type { Planet } from "@/lib/planet";
import type { DeviceKind } from "./DeviceModels";
export type Body = { title: string; id: string; settings: Planet };
export type SceneProps = {
  bodies: Body[];
  focus: number;
  select: (index: number) => void;
  hero?: boolean;
  center?: Body;
  intro?: boolean;
  device?: string;
  deviceKind?: DeviceKind;
  blackHole?: boolean;
  resetKey?: number;
};
const Scene = dynamic(() => import("./Atlas"), { ssr: false });
let support: boolean | undefined;
function supported() {
  if (support !== undefined) return support;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    support = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    support = false;
  }
  return support;
}
const subscribe = () => () => {};
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p role="status">3D unavailable. Use the links below.</p>
    ) : (
      this.props.children
    );
  }
}
export function UniverseCanvas(props: SceneProps) {
  const { motionEnabled, ready } = useExperience();
  const professional = useProfessional();
  const ok = useSyncExternalStore(
    subscribe,
    professional ? () => false : supported,
    () => false,
  );
  const [lost, setLost] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (!ready || !ok || professional || !host.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setMounted(true);
    });
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [ready, ok, professional]);
  if (!ready || professional) return null;
  if (!ok || lost)
    return (
      <p role="status" className="p-6 text-center">
        3D unavailable · Use the links below
      </p>
    );
  return (
    <div ref={host} className="size-full">
      {mounted && <Boundary>
        <Scene
          {...props}
          motion={motionEnabled && visible}
          onLoss={() => setLost(true)}
        />
      </Boundary>}
    </div>
  );
}
