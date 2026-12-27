/**
 * GLSL for the starfield particle layer.
 * Written for Three.js ShaderMaterial (WebGL2 compatible).
 */

export const starfieldVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uSize;

  attribute float aScale;
  attribute float aPhase;
  attribute vec3 aColor;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);

    // Twinkle each star on its own slow rhythm.
    float wave = sin(uTime * (0.32 + aPhase * 0.5) + aPhase * 23.0);
    vTwinkle = 0.72 + 0.28 * wave;

    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize =
      uSize * aScale * uPixelRatio * (1.0 / max(0.25, -mvPosition.z)) *
      (1.0 + wave * 0.14);
    gl_PointSize = clamp(gl_PointSize, 1.0, 44.0);

    vColor = aColor;
  }
`;

export const starfieldFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float distanceToCenter = length(uv);

    if (distanceToCenter > 0.5) discard;

    float core = smoothstep(0.5, 0.0, distanceToCenter);
    float halo = smoothstep(0.5, 0.14, distanceToCenter);
    float alpha = (core * 0.82 + halo * 0.32) * (0.55 + vTwinkle * 0.45);

    if (alpha < 0.012) discard;

    gl_FragColor = vec4(vColor * (0.82 + vTwinkle * 0.68), alpha);
  }
`;
