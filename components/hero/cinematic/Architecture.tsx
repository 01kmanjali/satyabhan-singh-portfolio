"use client";
/**
 * 80–100% of the hero: a night architectural lighting scene — decorative heritage poles lining a wet
 * street and building facades washed by ground uplights. Lamps and facade washes ignite in sequence.
 * Everything is driven by the shared `cam` state that the GSAP scroll timeline scrubs.
 */
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { buildHeritagePole } from "@/lib/three/pole";
import { cam } from "./state";

export const GROUND = -1.75;
const sstep = THREE.MathUtils.smoothstep;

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

export default function Architecture({ pairs }: { pairs: number }) {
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
    const s = cam.p, e = cam.env;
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

