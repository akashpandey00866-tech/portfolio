/**
 * GLSL for the Nexora Core — a softly breathing, noise-displaced energy sphere.
 * Noise implementation based on Ashima Arts' webgl-noise (MIT).
 */

const simplexNoise3D = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) {
    return 1.79284291400159 - 0.85373472095314 * r;
  }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

    // First corner
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);

    // Other corners
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);

    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;

    // Permutations
    i = mod289(i);
    vec4 p = permute(
      permute(
        permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
        i.y + vec4(0.0, i1.y, i2.y, 1.0)
      ) +
      i.x + vec4(0.0, i1.x, i2.x, 1.0)
    );

    // Gradients: 7x7 points over a square, mapped onto an octahedron.
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;

    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);

    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);

    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);

    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));

    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);

    vec4 norm = taylorInvSqrt(
      vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3))
    );
    p0 *= norm.x;
    p1 *= norm.y;
    p2 *= norm.z;
    p3 *= norm.w;

    vec4 m = max(
      0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)),
      0.0
    );
    m = m * m;

    return 42.0 * dot(
      m * m,
      vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3))
    );
  }
`;

export const coreVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAmplitude;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPosition;
  varying float vNoise;

  ${simplexNoise3D}

  void main() {
    vec3 p = position;

    // Two octaves: broad swelling plus finer plasma ripples.
    float broad = snoise(p * 1.05 + vec3(0.0, 0.0, uTime * 0.11));
    float detail = snoise(p * 2.55 - vec3(uTime * 0.07, 0.0, 0.0)) * 0.35;
    float displacement = (broad + detail) * uAmplitude;

    vNoise = broad + detail * 0.4;
    vPosition = p;
    vNormal = normalize(normalMatrix * normal);

    vec4 mvPosition = modelViewMatrix * vec4(p + normal * displacement, 1.0);
    vViewDir = normalize(-mvPosition.xyz);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const coreFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uColorC;

  varying vec3 vNormal;
  varying vec3 vViewDir;
  varying vec3 vPosition;
  varying float vNoise;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewDir);

    float fresnel = pow(1.0 - clamp(dot(normal, viewDir), 0.0, 1.0), 2.6);
    float band = smoothstep(-0.55, 0.65, vNoise);

    vec3 base = mix(uColorA, uColorB, band);
    base = mix(base, uColorC, smoothstep(0.22, 0.85, vNoise) * 0.72);

    // Slow, luminous veins that drift across the surface.
    float veinSource = sin(
      (vPosition.y * 3.4 - vPosition.x * 1.3) * 2.3 +
      vNoise * 5.2 +
      uTime * 0.55
    );
    float veins = pow(abs(veinSource), 16.0);

    // Faint latitude scan lines give the core a "live instrument" feel.
    float scan = smoothstep(0.93, 1.0, sin(vPosition.y * 11.0 + uTime * 0.3));

    vec3 color = base * (0.42 + band * 0.85);
    color += uColorC * fresnel * 1.9;
    color += mix(uColorC, vec3(1.0), 0.4) * veins * 0.62;
    color += uColorA * scan * 0.14;

    gl_FragColor = vec4(color, 1.0);
  }
`;
