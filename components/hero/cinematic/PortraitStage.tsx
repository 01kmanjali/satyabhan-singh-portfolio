"use client";
/**
 * The WebGL stage for the cinematic hero (React Three Fiber).
 *
 * Layers, back to front:
 *   background  – studio backdrop shader, halo and far bokeh (defocus driven by `cam.focus`)
 *   subject     – the background-removed portrait on a dense plane, displaced in a custom vertex shader
 *                 by a depth map estimated from the same photo. Normals come from the depth gradient,
 *                 so light and rim respond to the real relief of face, lapels and crossed arms.
 *   foreground  – near bokeh, dust and light shafts in front of the subject
 *   environment – night architectural lighting scene for the last 20% of the scroll
 *
 * One photograph cannot become a true 3D person, so the camera only orbits a few degrees around the
 * relief (depth parallax). The photo's pixels are never altered; only light is added on top.
 */
import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import Architecture from "./Architecture";
import { cam, PLANE } from "./state";

export type Tier = "high" | "low";
const lerp = THREE.MathUtils.lerp;
const sstep = THREE.MathUtils.smoothstep;
const IMG = { cutout: "/images/satyabhan-cutout.png", depth: "/images/portrait/depth.png" };

// ------------------------------------------------------------------ subject shaders
const subjectVert = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uDepthScale;
  uniform float uTexel;
  uniform float uNormalK;
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying float vDepth;
  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    float dx = texture2D(uDepth, uv + vec2(uTexel, 0.0)).r - texture2D(uDepth, uv - vec2(uTexel, 0.0)).r;
    float dy = texture2D(uDepth, uv + vec2(0.0, uTexel)).r - texture2D(uDepth, uv - vec2(0.0, uTexel)).r;
    vec3 p = position;
    p.z += d * uDepthScale;
    vDepth = d;
    vec3 n = normalize(vec3(-dx * uNormalK * uDepthScale, -dy * uNormalK * uDepthScale, 1.0));
    vNormalV = normalize(normalMatrix * n);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const subjectFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uReveal, uDissolve, uSweep, uLight, uTime, uEdgeTexel;
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying float vDepth;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
  float fbm(vec2 p){ return noise(p)*0.55 + noise(p*2.1)*0.3 + noise(p*4.3)*0.15; }
  void main() {
    vec4 c = texture2D(uMap, vUv);
    if (c.a < 0.03) discard;

    // silhouette edge: how close this pixel is to transparency
    float e = 0.0;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.785398;
      e += texture2D(uMap, vUv + vec2(cos(a), sin(a)) * uEdgeTexel).a;
    }
    float edge = 1.0 - e / 8.0;

    vec3 n = normalize(vNormalV);
    vec3 key = normalize(vec3(-0.55, 0.45, 0.75));
    vec3 rimDir = normalize(vec3(0.85, 0.25, -0.2));
    float diff = clamp(dot(n, key), 0.0, 1.0);
    float rim = pow(clamp(dot(n, rimDir) + 0.15, 0.0, 1.0), 2.0);

    vec3 col = c.rgb;
    // gentle modelling from the depth normals; original tones preserved
    col *= mix(0.86, 1.1, diff);
    // grade shadows towards plum, keep skin natural
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col += vec3(0.012, 0.0, 0.03) * (1.0 - lum);
    // rim light (pink) and edge glow (purple)
    col += vec3(0.85, 0.11, 0.6) * rim * 0.12;
    col += vec3(0.5, 0.18, 0.75) * smoothstep(0.2, 0.65, edge) * 0.55;
    // face stage: purple key light from the right, and a light sweep across
    col = mix(col, col * vec3(0.92, 0.86, 1.06) + vec3(0.05, 0.008, 0.09) * clamp(dot(n, normalize(vec3(0.7, 0.2, 0.7))), 0.0, 1.0), uLight * 0.7);
    float bandX = mix(-0.35, 1.35, uSweep);
    float band = exp(-pow((vUv.x + (vUv.y - 0.6) * 0.35 - bandX) * 5.5, 2.0));
    col += vec3(0.35, 0.08, 0.85) * band * 0.22 * sin(uSweep * 3.14159);

    float alpha = c.a;
    // intro reveal: a soft light front rising from the bottom
    float front = uReveal * 1.3 - 0.15;
    float rv = smoothstep(front - 0.12, front, vUv.y + fbm(vUv * 6.0) * 0.12);
    alpha *= 1.0 - rv;
    col += vec3(0.94, 0.36, 0.8) * (1.0 - smoothstep(0.0, 0.08, abs(vUv.y + fbm(vUv * 6.0) * 0.12 - front))) * step(uReveal, 0.999) * 1.2;

    // dissolve into light (top of the scroll's last fifth)
    if (uDissolve > 0.0) {
      float dn = fbm(vUv * 26.0 + uTime * 0.05) * 0.7 + (1.0 - vUv.y) * 0.3;
      float th = uDissolve * 1.08;
      if (dn < th) discard;
      float glow = 1.0 - smoothstep(0.0, 0.025, dn - th);
      col += vec3(0.95, 0.3, 0.75) * glow * 1.4;
      alpha *= 1.0 - smoothstep(0.55, 1.0, uDissolve);
    }
    gl_FragColor = vec4(col, alpha);
  }
`;

function Subject({ tier }: { tier: Tier }) {
  const [map, depth] = useTexture([IMG.cutout, IMG.depth]);
  const mat = useRef<THREE.ShaderMaterial>(null);
  useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    depth.colorSpace = THREE.NoColorSpace;
    depth.generateMipmaps = false;
    depth.minFilter = THREE.LinearFilter;
  }, [map, depth]);
  const seg = tier === "high" ? 320 : 160;
  const geo = useMemo(() => new THREE.PlaneGeometry(PLANE, PLANE, seg, seg), [seg]);
  useEffect(() => () => geo.dispose(), [geo]);
  const uniforms = useMemo(() => ({
    uMap: { value: map }, uDepth: { value: depth },
    uDepthScale: { value: 0.45 }, uTexel: { value: 3 / 640 }, uNormalK: { value: 9 }, uEdgeTexel: { value: 5 / 640 },
    uReveal: { value: 0 }, uDissolve: { value: 0 }, uSweep: { value: 0 }, uLight: { value: 0 }, uTime: { value: 0 },
  }), [map, depth]);
  useFrame((st) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uDepthScale.value = cam.depth;
    u.uReveal.value = cam.reveal;
    u.uDissolve.value = cam.dissolve;
    u.uSweep.value = cam.sweep;
    u.uLight.value = cam.light;
    u.uTime.value = st.clock.elapsedTime;
  });
  return (
    <mesh geometry={geo} visible renderOrder={2}>
      <shaderMaterial ref={mat} vertexShader={subjectVert} fragmentShader={subjectFrag} uniforms={uniforms} transparent />
    </mesh>
  );
}

// ------------------------------------------------------------------ background
const backdropFrag = /* glsl */ `
  uniform float uO, uTime, uLight;
  varying vec2 vUv;
  void main() {
    vec2 p = vUv - vec2(0.5, 0.56);
    p.x *= 1.6;
    float r = length(p);
    vec3 base = vec3(0.031, 0.024, 0.051);
    vec3 plum = vec3(0.086, 0.043, 0.149);
    vec3 col = mix(plum * 1.6, base, smoothstep(0.0, 0.55, r));
    col += vec3(0.455, 0.208, 0.722) * 0.22 * exp(-r * r * 9.0);
    col += vec3(0.94, 0.36, 0.8) * 0.12 * uLight * exp(-pow((vUv.x - 0.62) * 4.0, 2.0)) * smoothstep(0.1, 0.9, vUv.y);
    // slow light drift
    col += vec3(0.3, 0.12, 0.45) * 0.05 * sin(uTime * 0.25 + vUv.x * 3.0);
    gl_FragColor = vec4(pow(col, vec3(2.2)), uO); // authored in sRGB; the composer encodes the output
  }
`;
const basicVert = "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}";

function Backdrop() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uO: { value: 1 }, uTime: { value: 0 }, uLight: { value: 0 } }), []);
  useFrame((st) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uO.value = cam.reveal * (1 - cam.env);
    u.uTime.value = st.clock.elapsedTime;
    u.uLight.value = cam.light;
  });
  return (
    <mesh position={[0, 0.3, -3.2]} renderOrder={0}>
      <planeGeometry args={[34, 20]} />
      <shaderMaterial ref={mat} vertexShader={basicVert} fragmentShader={backdropFrag} uniforms={uniforms} transparent depthWrite={false} />
    </mesh>
  );
}

// ------------------------------------------------------------------ bokeh (used for background and foreground layers)
const bokehVert = /* glsl */ `
  attribute float aSize; attribute vec3 aColor; varying vec3 vColor; uniform float uScale; uniform float uDefocus;
  void main(){ vColor = aColor; vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uScale * (1.0 + uDefocus) / -mv.z; gl_Position = projectionMatrix * mv; }
`;
const bokehFrag = /* glsl */ `
  varying vec3 vColor; uniform float uOpacity; uniform float uDefocus;
  void main(){ float d = length(gl_PointCoord - 0.5);
    float f = clamp(uDefocus / 2.4, 0.0, 1.0);
    float soft = mix(0.12, 0.42, f);
    float a = (1.0 - smoothstep(soft, 0.5, d)) * 0.85 + (1.0 - smoothstep(0.46, 0.5, d)) * 0.25 * (1.0 - f);
    gl_FragColor = vec4(vColor * 0.6, a * uOpacity / (1.0 + uDefocus * 1.5)); }
`;
function Bokeh({ count, z, spread, size, opacity, clearCentre, defocus }: { count: number; z: [number, number]; spread: [number, number]; size: number; opacity: number; clearCentre: number; defocus: (f: number) => number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { size: vp } = useThree();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3), sz = new Float32Array(count), col = new Float32Array(count * 3);
    const pal = ["#7435B8", "#F05BCB", "#F6B8E5", "#9a5ad8"].map((c) => new THREE.Color(c));
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      let x = (rnd() - 0.5) * spread[0];
      if (Math.abs(x) < clearCentre) x = Math.sign(x || 1) * (clearCentre + rnd() * (spread[0] / 2 - clearCentre));
      pos.set([x, (rnd() - 0.5) * spread[1], lerp(z[0], z[1], rnd())], i * 3);
      sz[i] = size * (0.4 + rnd());
      const c = pal[i % pal.length];
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sz, 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    return g;
  }, [count, z, spread, size, clearCentre]);
  useEffect(() => () => geo.dispose(), [geo]);
  const uniforms = useMemo(() => ({ uScale: { value: 1 }, uOpacity: { value: 0 }, uDefocus: { value: 0 } }), []);
  const ref = useRef<THREE.Points>(null);
  useFrame((st) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uScale.value = vp.height * 0.5;
    u.uDefocus.value = defocus(cam.focus);
    u.uOpacity.value = opacity * cam.reveal * (1 - sstep(cam.p, 0.8, 0.9));
    if (ref.current) ref.current.position.y = Math.sin(st.clock.elapsedTime * 0.2 + z[0]) * 0.08;
  });
  return (
    <points ref={ref} geometry={geo} renderOrder={z[0] > 0 ? 5 : 1}>
      <shaderMaterial ref={mat} vertexShader={bokehVert} fragmentShader={bokehFrag} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3), c = new Float32Array(count * 3);
    const a = new THREE.Color("#7435B8"), b = new THREE.Color("#F05BCB"), w = new THREE.Color("#F6B8E5");
    let seed = 3;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < count; i++) {
      p.set([(rnd() - 0.5) * 9, (rnd() - 0.5) * 6, -1.5 + rnd() * 3.5], i * 3);
      const col = rnd() < 0.15 ? w : a.clone().lerp(b, rnd());
      c.set([col.r, col.g, col.b], i * 3);
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3));
    g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    return g;
  }, [count]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((st, dt) => {
    if (!ref.current) return;
    ref.current.position.y = ((st.clock.elapsedTime * 0.04) % 1) * 0.6 + cam.env * 1.2;
    ref.current.rotation.y += dt * 0.01;
    (ref.current.material as THREE.PointsMaterial).opacity = 0.55 * cam.reveal * (1 - cam.env * 0.5);
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.018} vertexColors transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

const shaftFrag = /* glsl */ `
  uniform float uO, uTime; varying vec2 vUv;
  void main(){ float x = abs(vUv.x - 0.5) * 2.0; float a = (1.0 - x) * (1.0 - x) * smoothstep(0.0, 0.5, vUv.y) * (1.0 - smoothstep(0.75, 1.0, vUv.y));
    a *= 0.75 + 0.25 * sin(uTime * 0.6 + vUv.y * 6.0);
    gl_FragColor = vec4(pow(mix(vec3(0.45, 0.21, 0.72), vec3(0.96, 0.6, 0.9), vUv.y), vec3(2.2)), a * uO); }
`;
/** Soft volumetric light shafts in front of / beside the subject (foreground depth layer). */
function Shafts() {
  const mats = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const uniforms = useMemo(() => [0, 1].map(() => ({ uO: { value: 0 }, uTime: { value: 0 } })), []);
  useFrame((st) => {
    mats.current.forEach((m, i) => {
      if (!m) return;
      m.uniforms.uTime.value = st.clock.elapsedTime + i * 2;
      m.uniforms.uO.value = (0.1 + cam.focus * 0.1 + cam.light * 0.08) * cam.reveal * (1 - sstep(cam.p, 0.8, 0.88));
    });
  });
  return (
    <group>
      {[[-1.9, 0.4, 0.9, 0.38], [2.1, 0.8, 0.6, -0.45]].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, 0, r]} renderOrder={4}>
          <planeGeometry args={[1.1, 7]} />
          <shaderMaterial ref={(m) => { mats.current[i] = m; }} vertexShader={basicVert} fragmentShader={shaftFrag} uniforms={uniforms[i]} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
    </group>
  );
}

// ------------------------------------------------------------------ camera
function Rig() {
  const { camera, size } = useThree();
  const pc = camera as THREE.PerspectiveCamera;
  const mouse = useRef(new THREE.Vector2());
  const target = useMemo(() => new THREE.Vector3(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const envPos = useMemo(() => new THREE.Vector3(), []);
  const envTarget = useMemo(() => new THREE.Vector3(), []);
  useFrame((state) => {
    const aspect = size.width / size.height;
    // narrow screens: open the lens a little for the street scene
    pc.fov = lerp(cam.fov, aspect < 1 ? 52 : cam.fov, cam.env);
    const half = Math.tan(THREE.MathUtils.degToRad(pc.fov) / 2);
    // distance at which the whole portrait fits; on portrait screens allow a slight side crop
    const fitH = (PLANE * 1.04) / 2 / half;
    const fitW = (PLANE * 0.86) / 2 / (half * aspect);
    const full = Math.max(fitH, fitW);
    const r = full * cam.zoom;
    mouse.current.lerp(state.pointer, 0.04);
    const orbit = cam.orbit + mouse.current.x * 0.035 * (1 - cam.env);
    const lift = cam.lift + mouse.current.y * 0.02 * (1 - cam.env);
    const zMid = cam.depth * 0.45; // look at the middle of the relief, so the orbit pivots inside him
    target.set(cam.tx, cam.ty, zMid);
    pos.set(target.x + Math.sin(orbit) * r, target.y + Math.sin(lift) * r, zMid + Math.cos(orbit) * Math.cos(lift) * r);

    // environment camera: glide down the street
    const glide = sstep(cam.p, 0.88, 1);
    envPos.set(mouse.current.x * 0.25, lerp(-0.5, -0.9, glide), lerp(4.6, 0.6, glide));
    envTarget.set(0, lerp(0.15, 0.3, glide), -40);
    const e = cam.env;
    pc.position.lerpVectors(pos, envPos, e);
    target.lerp(envTarget, e);
    pc.lookAt(target);
    // lens shift keeps the subject beside the captions without changing perspective
    pc.filmOffset = aspect > 1.1 ? -cam.shift * pc.filmGauge * (1 - e) : 0;
    // portrait screens: captions sit at the bottom, so frame him in the upper part of the view
    const vLift = aspect < 0.9 ? size.height * 0.17 * (1 - e) : 0;
    if (vLift > 0.5) pc.setViewOffset(size.width, size.height, 0, vLift, size.width, size.height);
    else if (pc.view) pc.clearViewOffset();
    pc.updateProjectionMatrix();
  });
  return null;
}

export default function PortraitStage({ active, tier }: { active: boolean; tier: Tier }) {
  const high = tier === "high";
  return (
    <Canvas
      className="!absolute inset-0"
      dpr={high ? [1, 1.75] : [1, 1.3]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 32, near: 0.05, far: 140, position: [0, 0, 8] }}
      gl={{ antialias: high, alpha: false, powerPreference: "high-performance" }}
      onCreated={({ gl }) => gl.setClearColor("#08060D")}
    >
      <fog attach="fog" args={["#08060D", 9, 48]} />
      <Rig />
      <Backdrop />
      <Bokeh count={high ? 26 : 12} z={[-2.8, -1.4]} spread={[9, 5.5]} size={0.45} opacity={0.55} clearCentre={1.1} defocus={(f) => 0.3 + f * 1.4} />
      <Suspense fallback={null}>
        <Subject tier={tier} />
      </Suspense>
      <Shafts />
      <Dust count={high ? 1400 : 500} />
      {high && <Bokeh count={9} z={[1.4, 2.4]} spread={[6, 4]} size={0.55} opacity={0.28} clearCentre={1.3} defocus={(f) => 0.6 + f * 1.8} />}
      <Architecture pairs={high ? 9 : 5} />
      <EffectComposer enabled multisampling={0}>
        <Bloom intensity={0.9} luminanceThreshold={0.62} luminanceSmoothing={0.25} mipmapBlur />
        <Vignette eskil={false} offset={0.25} darkness={0.75} />
      </EffectComposer>
    </Canvas>
  );
}
