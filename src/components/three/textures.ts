import { CanvasTexture } from "three";

/**
 * Generates a soft radial glow sprite at runtime so no texture asset or
 * network request is needed. The returned texture is white with alpha, so it
 * can be tinted per-material via `color`.
 */
export function createGlowTexture(size = 128) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");
  if (context) {
    const radius = size / 2;
    const gradient = context.createRadialGradient(
      radius,
      radius,
      0,
      radius,
      radius,
      radius,
    );
    gradient.addColorStop(0, "rgba(255,255,255,0.95)");
    gradient.addColorStop(0.16, "rgba(255,255,255,0.62)");
    gradient.addColorStop(0.38, "rgba(255,255,255,0.22)");
    gradient.addColorStop(0.68, "rgba(255,255,255,0.06)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = gradient;
    context.fillRect(0, 0, size, size);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = "SRGBColorSpace";
  texture.needsUpdate = true;
  return texture;
}
