"use client";
/**
 * Scroll-driven cinematic portrait.
 *
 * We only have a single 2D studio photo, so a true 360° turnaround is not
 * possible. Instead the background-removed cut-out is mapped onto a densely
 * subdivided plane and pushed into 3D with a depth map (vertex displacement).
 * A camera that orbits ±45° around that relief gives a convincing parallax
 * "turn", helped by depth-based rim lighting, silhouette echo layers and an
 * orbiting particle field.
 */
import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from "@react-three/postprocessing";
import * as THREE from "three";
import { heroState } from "@/lib/heroState";

const PLANE = 3.4; // world units, the photo is square

// ---------------------------------------------------------------- keyframes
// theta = orbit angle around the subject, r = distance, tx/ty = look-at point,
// depth = relief strength, rim = rim-light strength
type K = { p: number; theta: number; r: number; tx: number; ty: number; depth: number; rim: number };
const KEYS: K[] = [
  { p: 0.0, theta: 0, r: -1, tx: 0, ty: 0, depth: 0.35, rim: 0.35 },
  { p: 0.1, theta: 0, r: -1, tx: 0, ty: 0, depth: 0.35, rim: 0.4 },
  // 01: zoom into the suit / coat
  { p: 0.27, theta: 0.12, r: 2.9, tx: 0.45, ty: -0.45, depth: 0.45, rim: 0.6 },
  { p: 0.36, theta: -0.16, r: 3.0, tx: 0.5, ty: -0.4, depth: 0.5, rim: 0.7 },
  // 02: pseudo 360 orbit
  { p: 0.43, theta: -0.82, r: 5.6, tx: -0.75, ty: 0.1, depth: 0.75, rim: 1.0 },
  { p: 0.63, theta: 0.82, r: 5.6, tx: -0.75, ty: 0.1, depth: 0.75, rim: 1.0 },
  // 03: the face
  { p: 0.71, theta: 0.0, r: 2.6, tx: 0.1, ty: 0.7, depth: 0.5, rim: 0.6 },
  { p: 0.86, theta: 0.0, r: 1.85, tx: 0.1, ty: 0.68, depth: 0.45, rim: 0.45 },
  // 04: pull back, man moves to the right of frame
  { p: 1.0, theta: -0.18, r: -1.08, tx: -1.05, ty: 0.1, depth: 0.4, rim: 0.55 },
];

const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function sample(p: number, fullR: number) {
  const R = (k: K) => (k.r < 0 ? fullR * -k.r : k.r);
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const t = ease(THREE.MathUtils.clamp((p - a.p) / (b.p - a.p || 1), 0, 1));
  return {
    theta: lerp(a.theta, b.theta, t),
    r: lerp(R(a), R(b), t),
    tx: lerp(a.tx, b.tx, t),
    ty: lerp(a.ty, b.ty, t),
    depth: lerp(a.depth, b.depth, t),
    rim: lerp(a.rim, b.rim, t),
  };
}

// ---------------------------------------------------------------- shaders
const vert = /* glsl */ `
  uniform sampler2D uDepth;
  uniform float uDepthScale;
  uniform float uTime;
  varying vec2 vUv;
  varying float vDepth;
  void main() {
    vUv = uv;
    float d = texture2D(uDepth, uv).r;
    vDepth = d;
    vec3 p = position;
    p.z += d * uDepthScale + sin(uTime * 1.1 + uv.y * 5.0) * 0.008 * d;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const frag = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uDepth;
  uniform float uTime;
  uniform float uReveal;
  uniform float uRim;
  uniform float uScan;
  uniform vec3 uLightDir;
  uniform vec2 uTexel;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vec4 c = texture2D(uMap, vUv);

    // bottom-to-top hologram reveal
    float r = uReveal * 1.15;
    float vis = 1.0 - smoothstep(r - 0.03, r, vUv.y);
    float band = (1.0 - smoothstep(0.0, 0.05, abs(vUv.y - r))) * step(0.001, uReveal) * step(uReveal, 0.999);
    float a = c.a * vis * smoothstep(0.0, 0.1, vUv.y);
    if (a < 0.01 && band * c.a < 0.01) discard;

    // normals from the depth map
    float dx = texture2D(uDepth, vUv + vec2(uTexel.x * 3.0, 0.0)).r - texture2D(uDepth, vUv - vec2(uTexel.x * 3.0, 0.0)).r;
    float dy = texture2D(uDepth, vUv + vec2(0.0, uTexel.y * 3.0)).r - texture2D(uDepth, vUv - vec2(0.0, uTexel.y * 3.0)).r;
    vec3 n = normalize(vec3(-dx * 8.0, -dy * 8.0, 1.0));
    vec3 L = normalize(uLightDir);
    float slope = 1.0 - n.z;
    float diff = max(dot(n, L), 0.0);

    vec3 purple = vec3(0.62, 0.32, 0.98);
    vec3 pink = vec3(0.98, 0.30, 0.62);
    vec3 tint = mix(purple, pink, clamp(L.x * 0.5 + 0.5, 0.0, 1.0));

    vec3 col = c.rgb;
    // cinematic grade: cooler, slightly crushed, purple in the shadows
    col = pow(col, vec3(1.08));
    float lum = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, col * vec3(0.92, 0.86, 1.04), 0.5);
    col += purple * (1.0 - lum) * 0.05;

    // coloured key light raking across the relief
    col += tint * diff * slope * 1.6 * uRim;

    // silhouette edge glow
    float ea = texture2D(uMap, vUv + vec2(uTexel.x * 5.0, 0.0)).a
             + texture2D(uMap, vUv - vec2(uTexel.x * 5.0, 0.0)).a
             + texture2D(uMap, vUv + vec2(0.0, uTexel.y * 5.0)).a
             + texture2D(uMap, vUv - vec2(0.0, uTexel.y * 5.0)).a;
    float edge = clamp(1.0 - ea / 4.0, 0.0, 1.0) * c.a;
    col += mix(pink, purple, vUv.y) * edge * 3.0 * uRim;

    // scan band + faint scanlines during the turn
    col += pink * band * 2.0;
    col += purple * 0.06 * uScan * step(0.6, fract(vUv.y * 260.0 - uTime * 1.5));

    gl_FragColor = vec4(col, max(a, band * c.a));
  }
`;

const echoFrag = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float a = texture2D(uMap, vUv).a;
    if (a < 0.05) discard;
    gl_FragColor = vec4(uColor, a * uOpacity);
  }
`;

// ---------------------------------------------------------------- portrait
function Portrait() {
  const [map, depth] = useTexture(["/images/satyabhan-cutout.png", "/images/satyabhan-depth.png"]);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const geo = useMemo(() => new THREE.PlaneGeometry(PLANE, PLANE, 320, 320), []);
  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uDepth: { value: depth },
      uDepthScale: { value: 0.35 },
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uRim: { value: 0.4 },
      uScan: { value: 0 },
      uLightDir: { value: new THREE.Vector3(0.6, 0.3, 0.5) },
      uTexel: { value: new THREE.Vector2(1 / 640, 1 / 640) },
    }),
    [map, depth]
  );

  const echoes = useMemo(
    () =>
      [
        { z: -0.18, color: new THREE.Color("#a855f7") },
        { z: -0.38, color: new THREE.Color("#ec4899") },
        { z: -0.6, color: new THREE.Color("#7c3aed") },
      ].map((e) => ({
        ...e,
        uniforms: { uMap: { value: map }, uColor: { value: e.color }, uOpacity: { value: 0 }, uDepth: { value: depth }, uDepthScale: { value: 0.2 }, uTime: { value: 0 } },
      })),
    [map, depth]
  );

  const mainMat = useRef<THREE.ShaderMaterial>(null);
  const echoMats = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const { camera, size } = useThree();
  const smooth = useRef(0);
  const mouse = useRef(new THREE.Vector2());
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const p = heroState.progress;
    smooth.current += (p - smooth.current) * Math.min(1, dt * 4.5);
    const s = smooth.current;

    // distance that frames the whole photo for this aspect ratio
    const fov = ((camera as THREE.PerspectiveCamera).fov * Math.PI) / 180;
    const aspect = size.width / size.height;
    const fitH = (PLANE * 1.08) / (2 * Math.tan(fov / 2));
    const fullR = aspect < 1 ? fitH / aspect : fitH;

    const k = sample(s, fullR);
    mouse.current.lerp(state.pointer, 0.05);

    const theta = k.theta + mouse.current.x * 0.06;
    target.set(k.tx * Math.min(1, aspect * 0.6), k.ty, 0.2);
    camera.position.set(target.x + Math.sin(theta) * k.r, target.y + mouse.current.y * 0.08 * k.r * 0.3, Math.cos(theta) * k.r);
    camera.lookAt(target);

    if (!mainMat.current) return;
    const u = mainMat.current.uniforms as typeof uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uReveal.value = heroState.reveal;
    u.uDepthScale.value = k.depth;
    u.uRim.value = k.rim;
    const turn = THREE.MathUtils.smoothstep(s, 0.38, 0.44) * (1 - THREE.MathUtils.smoothstep(s, 0.62, 0.69));
    u.uScan.value = turn;
    // light orbits opposite to the camera so the rim always reads
    const lt = -theta * 1.6 + state.clock.elapsedTime * 0.25;
    u.uLightDir.value.set(Math.sin(lt), 0.35, Math.cos(lt) * 0.6);

    echoes.forEach((_, i) => {
      const m = echoMats.current[i];
      if (!m) return;
      m.uniforms.uOpacity.value = turn * (0.35 - i * 0.08) * heroState.reveal;
      m.uniforms.uDepthScale.value = k.depth * 0.5;
    });
  });

  return (
    <group>
      {echoes.map((e, i) => (
        <mesh key={i} geometry={geo} position={[0, 0, e.z]} scale={1 + (i + 1) * 0.012}>
          <shaderMaterial
            ref={(m) => { echoMats.current[i] = m; }}
            vertexShader={vert}
            fragmentShader={echoFrag}
            uniforms={e.uniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
      <mesh geometry={geo}>
        <shaderMaterial ref={mainMat} vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------- particles
function Particles({ count = 1800 }) {
  const ref = useRef<THREE.Points>(null);
  const { positions, colors, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const a = new THREE.Color("#a855f7"), b = new THREE.Color("#ec4899"), w = new THREE.Color("#f5d0fe");
    for (let i = 0; i < count; i++) {
      const r = 1.6 + Math.random() * 3.2;
      const t = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(t) * r;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = Math.sin(t) * r - 0.4;
      const c = Math.random() < 0.15 ? w : a.clone().lerp(b, Math.random());
      colors.set([c.r, c.g, c.b], i * 3);
      seeds[i] = Math.random();
    }
    return { positions, colors, seeds };
  }, [count]);

  useFrame((state, dt) => {
    if (!ref.current) return;
    const turn = THREE.MathUtils.smoothstep(heroState.progress, 0.36, 0.45) * (1 - THREE.MathUtils.smoothstep(heroState.progress, 0.62, 0.72));
    ref.current.rotation.y += dt * (0.04 + turn * 0.5);
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    (ref.current.material as THREE.PointsMaterial).opacity = 0.55 + turn * 0.35;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-seed" args={[seeds, 1]} />
      </bufferGeometry>
      <pointsMaterial size={0.022} vertexColors transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
}

// glowing floor ring + halo behind the subject
function Halo() {
  const ring = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ring.current) {
      ring.current.rotation.z = t * 0.2;
      const turn = THREE.MathUtils.smoothstep(heroState.progress, 0.36, 0.45) * (1 - THREE.MathUtils.smoothstep(heroState.progress, 0.62, 0.72));
      (ring.current.material as THREE.MeshBasicMaterial).opacity = 0.25 + turn * 0.6;
    }
    if (halo.current) halo.current.scale.setScalar(1 + Math.sin(t * 0.8) * 0.03);
  });
  return (
    <>
      <mesh ref={ring} position={[0, -1.75, 0.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.5, 0.008, 16, 160]} />
        <meshBasicMaterial color="#ec4899" transparent opacity={0.3} toneMapped={false} />
      </mesh>
      <mesh ref={halo} position={[0.1, 0.6, -1.2]}>
        <circleGeometry args={[1.6, 64]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `}
          fragmentShader={`varying vec2 vUv; void main(){ float d=distance(vUv,vec2(.5)); float a=1.0-smoothstep(0.,.5,d); gl_FragColor=vec4(mix(vec3(.93,.28,.6),vec3(.55,.25,.95),d*2.),a*.35);} `}
        />
      </mesh>
    </>
  );
}

export default function HeroScene({ active = true }: { active?: boolean }) {
  return (
    <div className="hero-canvas">
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 35, near: 0.1, far: 50, position: [0, 0, 6] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      
    >
      <Halo />
      <Particles />
      <Portrait />
      <EffectComposer>
        <Bloom intensity={0.9} luminanceThreshold={0.55} luminanceSmoothing={0.3} mipmapBlur />
        <ChromaticAberration offset={new THREE.Vector2(0.0006, 0.0006)} radialModulation={false} modulationOffset={0} />
        <Vignette eskil={false} offset={0.25} darkness={0.75} />
      </EffectComposer>
    </Canvas>
    </div>
  );
}
