"use client";
/**
 * Scroll-driven cinematic portrait → lighting environment.
 *
 * Honest note on "3D": there is a single 2D studio photograph. The background-removed cut-out is
 * displaced by a depth map on a dense plane, so it has real relief, and the camera moves around that
 * relief (parallax). It is not a 360° model, and the turn is kept subtle so the illusion holds.
 */
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { heroState } from "@/lib/heroState";
import { buildHeritagePole } from "@/lib/three/pole";

export type Tier = "high" | "mid" | "low";

const PLANE = 3.4;
const GROUND = -1.75;
const sstep = THREE.MathUtils.smoothstep;
const lerp = THREE.MathUtils.lerp;

// ------------------------------------------------------------------ camera keyframes (portrait phase)
type K = { p: number; theta: number; r: number; tx: number; ty: number; depth: number; rim: number };
const KEYS: K[] = [
  { p: 0.0, theta: 0, r: -1, tx: 0, ty: 0, depth: 0.35, rim: 0.55 },
  { p: 0.08, theta: 0, r: -1, tx: 0, ty: 0, depth: 0.35, rim: 0.6 },
  // scene 2: suit & coat
  { p: 0.26, theta: 0.1, r: 2.7, tx: 0.42, ty: -0.5, depth: 0.45, rim: 0.7 },
  { p: 0.34, theta: -0.12, r: 2.85, tx: 0.48, ty: -0.42, depth: 0.5, rim: 0.8 },
  // scene 3: subtle perspective rotation with depth layers
  { p: 0.4, theta: -0.55, r: 5.3, tx: -0.7, ty: 0.1, depth: 0.7, rim: 1.0 },
  { p: 0.58, theta: 0.55, r: 5.3, tx: -0.7, ty: 0.1, depth: 0.7, rim: 1.0 },
  // scene 4: face
  { p: 0.66, theta: 0.0, r: 2.8, tx: 0.45, ty: 0.68, depth: 0.5, rim: 0.7 },
  { p: 0.76, theta: 0.0, r: 2.0, tx: 0.62, ty: 0.66, depth: 0.45, rim: 0.6 },
  { p: 1.0, theta: 0.0, r: 2.0, tx: 0.62, ty: 0.66, depth: 0.45, rim: 0.6 },
];
const ease = (t: number) => t * t * (3 - 2 * t);
function sample(p: number, fullR: number) {
  const R = (k: K) => (k.r < 0 ? fullR * -k.r : k.r);
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = ease(THREE.MathUtils.clamp((p - a.p) / (b.p - a.p || 1), 0, 1));
  return { theta: lerp(a.theta, b.theta, t), r: lerp(R(a), R(b), t), tx: lerp(a.tx, b.tx, t), ty: lerp(a.ty, b.ty, t), depth: lerp(a.depth, b.depth, t), rim: lerp(a.rim, b.rim, t) };
}
/** 0 → 1 while the portrait hands over to the lighting environment (scene 5). */
const envMix = (p: number) => sstep(p, 0.8, 0.95);
const turnMix = (p: number) => sstep(p, 0.34, 0.41) * (1 - sstep(p, 0.58, 0.64));

// ------------------------------------------------------------------ portrait shaders
const vert = /* glsl */ `
  uniform sampler2D uDepth; uniform float uDepthScale; uniform float uTime;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    vec3 p = position;
    p.z += d * uDepthScale + sin(uTime * 1.1 + uv.y * 5.0) * 0.008 * d;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const frag = /* glsl */ `
  uniform sampler2D uMap; uniform sampler2D uDepth;
  uniform float uTime, uReveal, uRim, uScan, uDissolve, uSweep;
  uniform vec3 uLightDir; uniform vec2 uTexel;
  varying vec2 vUv;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
  void main() {
    vec4 c = texture2D(uMap, vUv);
    float r = uReveal * 1.15;
    float vis = 1.0 - smoothstep(r - 0.03, r, vUv.y);
    float band = (1.0 - smoothstep(0.0, 0.05, abs(vUv.y - r))) * step(0.001, uReveal) * step(uReveal, 0.999);
    float a = c.a * vis * smoothstep(0.0, 0.1, vUv.y);

    // dissolve into light (scene 5)
    float n = noise(vUv * 9.0) * 0.7 + noise(vUv * 31.0) * 0.3;
    float cut = uDissolve * 1.15;
    if (n < cut) discard;
    float burn = (1.0 - smoothstep(0.0, 0.06, n - cut)) * step(0.001, uDissolve);

    if (a < 0.01 && band * c.a < 0.01) discard;

    float dx = texture2D(uDepth, vUv + vec2(uTexel.x * 3.0, 0.0)).r - texture2D(uDepth, vUv - vec2(uTexel.x * 3.0, 0.0)).r;
    float dy = texture2D(uDepth, vUv + vec2(0.0, uTexel.y * 3.0)).r - texture2D(uDepth, vUv - vec2(0.0, uTexel.y * 3.0)).r;
    vec3 nrm = normalize(vec3(-dx * 8.0, -dy * 8.0, 1.0));
    vec3 L = normalize(uLightDir);
    float slope = 1.0 - nrm.z;
    float diff = max(dot(nrm, L), 0.0);

    vec3 royal = vec3(0.455, 0.208, 0.722);
    vec3 neon = vec3(0.941, 0.357, 0.796);
    vec3 tint = mix(royal, neon, clamp(L.x * 0.5 + 0.5, 0.0, 1.0));

    // low-key cinematic grade: crush, cool, purple shadows
    vec3 col = pow(c.rgb, vec3(1.18)) * 0.86;
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, col * vec3(0.9, 0.84, 1.05), 0.55);
    col += royal * (1.0 - lum) * 0.05;
    // side key light falloff (darker on the left)
    col *= mix(0.62, 1.08, smoothstep(0.1, 0.85, vUv.x));

    col += tint * diff * slope * 1.8 * uRim;
    float ea = texture2D(uMap, vUv + vec2(uTexel.x * 5.0, 0.0)).a + texture2D(uMap, vUv - vec2(uTexel.x * 5.0, 0.0)).a
             + texture2D(uMap, vUv + vec2(0.0, uTexel.y * 5.0)).a + texture2D(uMap, vUv - vec2(0.0, uTexel.y * 5.0)).a;
    float edge = clamp(1.0 - ea / 4.0, 0.0, 1.0) * c.a;
    col += mix(neon, royal, vUv.y) * edge * 3.2 * uRim;
    col += neon * band * 2.0;
    col += royal * 0.05 * uScan * step(0.6, fract(vUv.y * 260.0 - uTime * 1.5));
    col += neon * burn * 3.0;
    // scene 4: a purple light sweeps across the face
    float sw = exp(-pow((vUv.x + vUv.y * 0.35 - (uSweep * 1.9 - 0.3)) * 7.0, 2.0)) * step(0.001, uSweep) * step(uSweep, 0.999);
    col += mix(royal, neon, 0.35) * sw * 0.9 * c.a;

    gl_FragColor = vec4(col, max(a, band * c.a));
  }
`;
const echoFrag = /* glsl */ `
  uniform sampler2D uMap; uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv;
  void main(){ float a = texture2D(uMap, vUv).a; if (a < 0.05) discard; gl_FragColor = vec4(uColor, a * uOpacity); }
`;

function Portrait({ tier }: { tier: Tier }) {
  const mobile = tier === "low";
  const [map, depth] = useTexture(["./images/satyabhan-cutout.png", "./images/satyabhan-depth.png"]);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const geo = useMemo(() => new THREE.PlaneGeometry(PLANE, PLANE, mobile ? 160 : 300, mobile ? 160 : 300), [mobile]);
  const uniforms = useMemo(() => ({
    uMap: { value: map }, uDepth: { value: depth }, uDepthScale: { value: 0.35 }, uTime: { value: 0 }, uReveal: { value: 0 },
    uRim: { value: 0.5 }, uScan: { value: 0 }, uDissolve: { value: 0 }, uSweep: { value: 0 }, uLightDir: { value: new THREE.Vector3(0.6, 0.3, 0.5) },
    uTexel: { value: new THREE.Vector2(1 / 640, 1 / 640) },
  }), [map, depth]);
  const echoes = useMemo(() => (tier !== "high" ? [] : ["#7435B8", "#F05BCB", "#160B26"]).map((c, i) => ({
    z: -0.18 - i * 0.2,
    uniforms: { uMap: { value: map }, uDepth: { value: depth }, uDepthScale: { value: 0.2 }, uTime: { value: 0 }, uColor: { value: new THREE.Color(c) }, uOpacity: { value: 0 } },
  })), [map, depth, tier]);

  useEffect(() => () => geo.dispose(), [geo]);
  const mainMat = useRef<THREE.ShaderMaterial>(null);
  const echoMats = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    const s = heroState.smooth, k = sample(s, 6), turn = turnMix(s);
    const m = mainMat.current;
    if (!m || !group.current) return;
    const u = m.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uReveal.value = heroState.reveal;
    u.uDepthScale.value = k.depth;
    u.uRim.value = k.rim;
    u.uScan.value = turn;
    u.uDissolve.value = sstep(s, 0.78, 0.86);
    u.uSweep.value = THREE.MathUtils.clamp((s - 0.63) / 0.14, 0, 1);
    const lt = -k.theta * 1.6 + state.clock.elapsedTime * 0.25;
    (u.uLightDir.value as THREE.Vector3).set(Math.sin(lt), 0.35, Math.cos(lt) * 0.6);
    group.current.visible = s < 0.87;
    echoMats.current.forEach((em, i) => { if (em) { em.uniforms.uOpacity.value = turn * (0.32 - i * 0.08) * heroState.reveal; em.uniforms.uDepthScale.value = k.depth * 0.5; } });
  });

  return (
    <group ref={group}>
      {echoes.map((e, i) => (
        <mesh key={i} geometry={geo} position={[0, 0, e.z]} scale={1 + (i + 1) * 0.012}>
          <shaderMaterial ref={(mm) => { echoMats.current[i] = mm; }} vertexShader={vert} fragmentShader={echoFrag} uniforms={e.uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ))}
      <mesh geometry={geo}>
        <shaderMaterial ref={mainMat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent />
      </mesh>
    </group>
  );
}

// ------------------------------------------------------------------ depth layers (foreground / background bokeh)
const bokehVert = /* glsl */ `
  attribute float aSize; attribute vec3 aColor; varying vec3 vColor; uniform float uScale;
  void main(){ vColor = aColor; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aSize * uScale / -mv.z; gl_Position = projectionMatrix * mv; }
`;
const bokehFrag = /* glsl */ `
  varying vec3 vColor; uniform float uOpacity;
  void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.15, d) * 0.9 + smoothstep(0.5, 0.46, d) * 0.25; gl_FragColor = vec4(vColor, a * uOpacity); }
`;
function BokehLayer({ count, z, spread, size, opacity }: { count: number; z: [number, number]; spread: number; size: number; opacity: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { size: vp } = useThree();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3), sz = new Float32Array(count), col = new Float32Array(count * 3);
    const pal = ["#7435B8", "#F05BCB", "#F6B8E5", "#190D2B"].map((c) => new THREE.Color(c));
    for (let i = 0; i < count; i++) {
      let bx = (Math.random() - 0.5) * spread; if (Math.abs(bx) < spread * 0.18) bx += Math.sign(bx || 1) * spread * 0.18;
      pos.set([bx, (Math.random() - 0.5) * spread * 0.6, lerp(z[0], z[1], Math.random())], i * 3);
      sz[i] = size * (0.4 + Math.random());
      const c = pal[i % pal.length]; col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sz, 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    return g;
  }, [count, z, spread, size]);
  useEffect(() => () => geo.dispose(), [geo]);
  const uniforms = useMemo(() => ({ uScale: { value: 1 }, uOpacity: { value: opacity } }), [opacity]);
  useFrame(() => {
    if (!mat.current) return;
    const s = heroState.smooth;
    mat.current.uniforms.uScale.value = vp.height * 0.5;
    mat.current.uniforms.uOpacity.value = opacity * (0.35 + turnMix(s) * 0.9) * (1 - sstep(s, 0.74, 0.84)) * heroState.reveal;
  });
  return (
    <points geometry={geo}>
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
    for (let i = 0; i < count; i++) {
      const r = 1.6 + Math.random() * 3.4, t = Math.random() * Math.PI * 2;
      p.set([Math.cos(t) * r, (Math.random() - 0.5) * 6, Math.sin(t) * r - 0.4], i * 3);
      const col = Math.random() < 0.15 ? w : a.clone().lerp(b, Math.random()); c.set([col.r, col.g, col.b], i * 3);
    }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3));
    return g;
  }, [count]);
  useEffect(() => () => geo.dispose(), [geo]);
  useFrame((st, dt) => {
    if (!ref.current) return;
    const s = heroState.smooth;
    ref.current.rotation.y += dt * (0.03 + turnMix(s) * 0.35);
    ref.current.position.y = Math.sin(st.clock.elapsedTime * 0.3) * 0.1 + envMix(s) * 1.5;
    (ref.current.material as THREE.PointsMaterial).opacity = (0.5 + turnMix(s) * 0.3) * (1 - envMix(s) * 0.6);
  });
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial size={0.02} vertexColors transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function Halo() {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  useFrame((st) => {
    if (ref.current) ref.current.scale.setScalar(1 + Math.sin(st.clock.elapsedTime * 0.8) * 0.03);
    if (mat.current) mat.current.uniforms.uO.value = 0.32 * (1 - sstep(heroState.smooth, 0.76, 0.86)) * heroState.reveal;
  });
  const uniforms = useMemo(() => ({ uO: { value: 0 } }), []);
  return (
    <mesh ref={ref} position={[0.25, 0.55, -1.3]}>
      <circleGeometry args={[1.7, 64]} />
      <shaderMaterial ref={mat} transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={uniforms}
        vertexShader="varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}"
        fragmentShader="uniform float uO; varying vec2 vUv; void main(){ float d=distance(vUv,vec2(.5)); float a=1.0-smoothstep(0.,.5,d); gl_FragColor=vec4(mix(vec3(.94,.36,.8),vec3(.45,.21,.72),d*2.),a*uO);} " />
    </mesh>
  );
}

// ------------------------------------------------------------------ scene 5: lighting environment
// grazing uplight wash on a facade: soft vertical beams from ground fixtures
const washFrag = `uniform float uO; uniform float uCols; uniform vec3 uC; varying vec2 vUv;
void main(){
  float cx = fract(vUv.x * uCols);
  float beam = exp(-pow((cx - 0.5) * 5.0, 2.0));
  float fall = pow(1.0 - vUv.y, 1.6);
  float base = exp(-vUv.y * 9.0) * 0.6;
  float edge = smoothstep(0.0, 0.04, vUv.x) * (1.0 - smoothstep(0.96, 1.0, vUv.x));
  float floors = 0.72 + 0.28 * smoothstep(0.0, 0.05, fract(vUv.y * 5.0));
  vec2 w = fract(vec2(vUv.x * uCols * 3.0, vUv.y * 10.0));
  float win = step(0.3, w.x) * step(w.x, 0.7) * step(0.35, w.y) * step(w.y, 0.75) * step(0.12, vUv.y);
  float a = (beam * fall * 0.8 + base) * edge * floors * (1.0 - win * 0.55);
  gl_FragColor = vec4(uC, a * uO);
}`;
const poolFrag = /* glsl */ `
  uniform float uO; uniform vec3 uC; varying vec2 vUv;
  void main(){ float d = length((vUv - 0.5) * vec2(1.0, 1.0)); float a = pow(1.0 - smoothstep(0.0, 0.5, d), 2.0); gl_FragColor = vec4(uC, a * uO); }
`;
const basicVert = "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}";

function fxMat(fragmentShader: string, uniforms: Record<string, THREE.IUniform>, additive = true) {
  return new THREE.ShaderMaterial({ vertexShader: basicVert, fragmentShader, uniforms, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
}
const skyFrag = "uniform float uO; varying vec2 vUv; void main(){ vec3 top=vec3(0.031,0.024,0.051); vec3 mid=vec3(0.098,0.051,0.169); vec3 hz=vec3(0.455,0.208,0.722); float y=vUv.y; vec3 c=mix(hz*0.55,mid,smoothstep(0.0,0.22,y)); c=mix(c,top,smoothstep(0.22,0.8,y)); c+=vec3(0.94,0.36,0.8)*0.18*exp(-pow((y-0.08)*9.0,2.0)); gl_FragColor=vec4(c*0.75,uO);} ";
const streakFrag = "uniform float uO; uniform vec3 uC; varying vec2 vUv; void main(){ float a=(1.0-abs(vUv.x-0.5)*2.0)*smoothstep(0.0,0.6,vUv.y)*(1.0-smoothstep(0.85,1.0,vUv.y)); gl_FragColor=vec4(mix(uC,vec3(1.0,0.85,0.7),vUv.y),a*uO);} ";

function Boulevard({ pairs }: { pairs: number }) {
  const group = useRef<THREE.Group>(null);
  const built = useMemo(() => {
    const metal = new THREE.MeshStandardMaterial({ color: 0x1a1424, metalness: 0.85, roughness: 0.35 });
    const trim = new THREE.MeshStandardMaterial({ color: 0xb89cd8, metalness: 1, roughness: 0.25 });
    const poles: { obj: THREE.Group; glass: THREE.MeshStandardMaterial; z: number; x: number }[] = [];
    for (let i = 0; i < pairs; i++) for (const side of [-1, 1]) {
      const { group: g, glassMat } = buildHeritagePole({ metal, trim });
      const z = -2.5 - i * 5 - (side > 0 ? 2.5 : 0);
      g.scale.setScalar(0.82);
      g.position.set(side * 2.9, GROUND, z);
      g.rotation.y = side > 0 ? 0 : Math.PI;
      poles.push({ obj: g, glass: glassMat, z, x: side * 2.9 });
    }
    return poles;
  }, [pairs]);
  useEffect(() => () => {
    built.forEach((p) => p.obj.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
    }));
  }, [built]);
  const pools = useMemo(() => built.map(() => ({ uO: { value: 0 }, uC: { value: new THREE.Color("#ffcfa8") } })), [built]);
  const streaks = useMemo(() => built.map(() => ({ uO: { value: 0 }, uC: { value: new THREE.Color("#f05bcb") } })), [built]);
  const sky = useMemo(() => ({ uO: { value: 0 } }), []);
  const facades = useMemo(() => {
    const out: { x: number; z: number; w: number; h: number; cols: number }[] = [];
    const n = Math.max(3, Math.round(pairs * 0.7));
    for (let i = 0; i < n; i++) for (const side of [-1, 1]) {
      out.push({ x: side * (6.2 + (i % 2) * 0.6), z: -6 - i * 7 - (side > 0 ? 3 : 0), w: 6.2, h: 4.5 + ((i * 7 + (side > 0 ? 3 : 0)) % 4) * 0.9, cols: 4 + (i % 3) });
    }
    return out;
  }, [pairs]);
  const washes = useMemo(() => facades.map((f, i) => ({ uO: { value: 0 }, uCols: { value: f.cols }, uC: { value: new THREE.Color(i % 3 === 0 ? "#f05bcb" : i % 3 === 1 ? "#ffcfa8" : "#a070e0") } })), [facades]);
  const mats = useMemo(() => ({
    sky: fxMat(skyFrag, sky, false),
    pools: pools.map((u) => fxMat(poolFrag, u)),
    streaks: streaks.map((u) => fxMat(streakFrag, u)),
    washes: washes.map((u) => fxMat(washFrag, u)),
  }), [sky, pools, streaks, washes]);
  useEffect(() => () => { mats.sky.dispose(); [...mats.pools, ...mats.streaks, ...mats.washes].forEach((m) => m.dispose()); }, [mats]);

  useFrame(() => {
    const s = heroState.smooth, e = envMix(s);
    if (!group.current) return;
    group.current.visible = s > 0.76;
    sky.uO.value = e;
    built.forEach((p, i) => {
      // lamps ignite one pair at a time, front to back
      const idx = Math.floor(i / 2);
      const on = sstep(s, 0.83 + idx * 0.012, 0.86 + idx * 0.012);
      p.glass.emissiveIntensity = on * 5;
      pools[i].uO.value = on * 0.45;
      streaks[i].uO.value = on * 0.35;
    });
    washes.forEach((w, i) => { w.uO.value = sstep(s, 0.86 + i * 0.006, 0.92 + i * 0.006) * 0.7; });
  });

  return (
    <group ref={group} visible={false}>
      {/* night sky with a horizon glow */}
      <mesh position={[0, 6, -60]}>
        <planeGeometry args={[220, 70]} />
        <primitive object={mats.sky} attach="material" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND, -30]}>
        <planeGeometry args={[80, 90]} />
        <meshStandardMaterial color="#0b0812" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND + 0.005, -30]}>
        <planeGeometry args={[3.6, 90]} />
        <meshStandardMaterial color="#120c1c" metalness={0.6} roughness={0.25} />
      </mesh>
      {built.map((p, i) => (
        <group key={i}>
          <primitive object={p.obj} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[p.x * 0.75, GROUND + 0.01, p.z]}>
            <planeGeometry args={[4.2, 4.2]} />
            <primitive object={mats.pools[i]} attach="material" />
          </mesh>
          {/* wet-road reflection streak */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[p.x * 0.62, GROUND + 0.012, p.z + 2.2]}>
            <planeGeometry args={[0.35, 4.5]} />
            <primitive object={mats.streaks[i]} attach="material" />
          </mesh>
        </group>
      ))}
      {/* architectural lighting: building facades washed by uplights behind the poles */}
      {facades.map((f, i) => (
        <group key={"f" + i} position={[f.x, GROUND, f.z]} rotation={[0, f.x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh position={[0, f.h / 2, 0]}>
            <planeGeometry args={[f.w, f.h]} />
            <meshStandardMaterial color="#120b1d" metalness={0.2} roughness={0.85} />
          </mesh>
          <mesh position={[0, f.h / 2, 0.02]}>
            <planeGeometry args={[f.w, f.h]} />
            <primitive object={mats.washes[i]} attach="material" />
          </mesh>
        </group>
      ))}
      <pointLight position={[-2.2, 1.8, -2.5]} color="#ffcfa8" intensity={6} distance={9} />
      <pointLight position={[2.2, 1.8, -5]} color="#ffcfa8" intensity={6} distance={9} />
      <hemisphereLight args={["#7435B8", "#08060D", 0.6]} />
    </group>
  );
}

// ------------------------------------------------------------------ camera rig
function Rig() {
  const { camera, size } = useThree();
  const smooth = useRef(0);
  const mouse = useRef(new THREE.Vector2());
  const target = useMemo(() => new THREE.Vector3(), []);
  const portraitPos = useMemo(() => new THREE.Vector3(), []);
  const envPos = useMemo(() => new THREE.Vector3(), []);
  const envTarget = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, dt) => {
    smooth.current += (heroState.progress - smooth.current) * Math.min(1, dt * 4.5);
    const s = smooth.current;
    heroState.smooth = s;
    const fov = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
    const aspect = size.width / size.height;
    const fitH = (PLANE * 1.08) / (2 * Math.tan(fov / 2));
    const fullR = aspect < 1 ? fitH / aspect : fitH;
    const k = sample(s, fullR);
    mouse.current.lerp(state.pointer, 0.05);
    const theta = k.theta + mouse.current.x * 0.05;
    const txScale = Math.min(1, aspect * 0.6);
    target.set(k.tx * txScale, k.ty, 0.2);
    portraitPos.set(target.x + Math.sin(theta) * k.r, target.y + mouse.current.y * 0.06 * k.r * 0.3, Math.cos(theta) * k.r);

    // scene 5: glide down and forward along the boulevard
    const e = envMix(s);
    const glide = sstep(s, 0.9, 1);
    envPos.set(mouse.current.x * 0.25, lerp(-0.55, -0.9, glide), lerp(4.2, 0.2, glide));
    envTarget.set(0, lerp(0.1, 0.25, glide), -40);
    camera.position.lerpVectors(portraitPos, envPos, e);
    target.lerp(envTarget, e);
    camera.lookAt(target);
  });
  return null;
}

export default function HeroScene({ active = true, tier = "high" }: { active?: boolean; tier?: Tier }) {
  const low = tier === "low", high = tier === "high";
  return (
    <div className="hero-canvas" aria-hidden="true">
      <Canvas dpr={low ? [1, 1.25] : [1, 1.75]} frameloop={active ? "always" : "never"}
        camera={{ fov: 35, near: 0.1, far: 140, position: [0, 0, 6] }}
        gl={{ antialias: !low, alpha: true, powerPreference: "high-performance" }}>
        <fog attach="fog" args={["#08060D", 8, 48]} />
        <Rig />
        <Halo />
        <BokehLayer count={low ? 8 : high ? 24 : 16} z={[-6, -3]} spread={14} size={0.5} opacity={0.5} />
        <Dust count={low ? 500 : high ? 1600 : 1000} />
        <Portrait tier={tier} />
        {high && <BokehLayer count={10} z={[2.2, 3.4]} spread={7} size={0.6} opacity={0.22} />}
        <Boulevard pairs={low ? 5 : high ? 10 : 7} />
        <EffectComposer enabled multisampling={0}>
          <Bloom intensity={0.95} luminanceThreshold={0.6} luminanceSmoothing={0.25} mipmapBlur />
          <Vignette eskil={false} offset={0.25} darkness={0.8} />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
