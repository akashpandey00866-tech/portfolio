"use client";

/* eslint-disable react-hooks/immutability -- useFrame is React Three Fiber's
   sanctioned animation loop; mutating the camera there is the intended API
   and happens outside React's render cycle. */

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MathUtils } from "three";

import { universeScroll } from "@/lib/universe-scroll";

interface CameraRigProps {
  compact: boolean;
  mobile: boolean;
  /** True when the core sits in a top "stage" above stacked hero copy. */
  stage: boolean;
}

/**
 * Moves the camera along the page scroll and adds a soft pointer parallax.
 * All motion is damped inside useFrame so React never re-renders on scroll.
 */
export function CameraRig({ compact, mobile, stage }: CameraRigProps) {
  const { camera } = useThree();
  const progress = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    progress.current = MathUtils.damp(
      progress.current,
      universeScroll.progress,
      2.2,
      dt,
    );

    const p = progress.current;
    const baseZ = mobile ? 9.7 : stage ? 9.7 : compact ? 10.1 : 9.5;
    const range = stage ? 0.45 : 1;

    const targetX =
      Math.sin(p * Math.PI * 1.5) * 0.55 * range +
      state.pointer.x * 0.36 * range;
    const targetY =
      Math.cos(p * Math.PI) * 0.16 * range + state.pointer.y * 0.2 * range;
    const targetZ =
      baseZ + Math.sin(p * Math.PI) * 0.85 * range + p * 0.9 * range;

    camera.position.x = MathUtils.damp(camera.position.x, targetX, 2.4, dt);
    camera.position.y = MathUtils.damp(camera.position.y, targetY, 2.4, dt);
    camera.position.z = MathUtils.damp(camera.position.z, targetZ, 1.9, dt);

    camera.lookAt(state.pointer.x * 0.14, state.pointer.y * 0.08 - 0.04, -1.4);
  });

  return null;
}
