"use client";

import {
  Component,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

import { useExperience } from "@/components/providers/experience-provider";

const UniverseScene = dynamic(
  () =>
    import("@/components/three/UniverseScene").then(
      (module) => module.UniverseScene,
    ),
  { ssr: false },
);

const subscribeNoop = () => () => {};
const getServerWebGL = () => false;

let cachedWebGL: boolean | null = null;

function getClientWebGL() {
  if (cachedWebGL !== null) return cachedWebGL;

  try {
    const canvas = document.createElement("canvas");
    cachedWebGL = Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    cachedWebGL = false;
  }

  return cachedWebGL;
}

interface BoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

class SceneErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    // The CSS cosmic backdrop stays visible underneath, so a WebGL failure
    // degrades cleanly instead of breaking the page.
    console.warn("NEXORA: 3D universe disabled after a WebGL error.", error);
  }

  render() {
    if (this.state.failed) return this.props.fallback ?? null;
    return this.props.children;
  }
}

/**
 * Mounts the WebGL universe only on the home page, once the visitor's motion
 * preference is known, and only when WebGL is actually available.
 */
export function UniverseCanvas() {
  const pathname = usePathname();
  const { motionEnabled, ready } = useExperience();
  const webglSupported = useSyncExternalStore(
    subscribeNoop,
    getClientWebGL,
    getServerWebGL,
  );

  const active = pathname === "/" && ready && motionEnabled && webglSupported;

  if (!active) return null;

  return (
    <div className="universe-layer" aria-hidden="true">
      <SceneErrorBoundary>
        <UniverseScene />
      </SceneErrorBoundary>
    </div>
  );
}
