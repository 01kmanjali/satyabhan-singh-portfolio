"use client";
/** A procedural heritage-style decorative lamp pole, built in three.js. */
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, Float, ContactShadows } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";

function Pole({ scrollRef }: { scrollRef: React.RefObject<number> }) {
  const group = useRef<THREE.Group>(null);

  const shaft = useMemo(() => {
    // radius, height profile for the lathe: fluted base, tapered shaft, collars
    const pts: [number, number][] = [
      [0.0, 0], [0.62, 0], [0.62, 0.08], [0.55, 0.12], [0.55, 0.5], [0.48, 0.55], [0.5, 0.62], [0.36, 0.72],
      [0.3, 1.1], [0.36, 1.16], [0.36, 1.22], [0.2, 1.3], [0.16, 1.5], [0.12, 3.6], [0.16, 3.66], [0.16, 3.72],
      [0.11, 3.78], [0.1, 4.4], [0.15, 4.46], [0.15, 4.52], [0.08, 4.6], [0.0, 4.62],
    ];
    return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 64);
  }, []);

  const arm = useMemo(() => {
    const c = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, 4.0, 0), new THREE.Vector3(0.3, 4.6, 0), new THREE.Vector3(0.9, 4.65, 0), new THREE.Vector3(1.05, 4.35, 0)
    );
    return new THREE.TubeGeometry(c, 48, 0.035, 12, false);
  }, []);
  const curl = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 60; i++) {
      const t = i / 60, a = t * Math.PI * 2.2, r = 0.22 * (1 - t * 0.8);
      pts.push(new THREE.Vector3(0.35 + Math.cos(a) * r, 4.05 + Math.sin(a) * r, 0));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.02, 8, false);
  }, []);

  const metal = <meshStandardMaterial color="#1a1024" metalness={0.95} roughness={0.28} />;
  const gold = <meshStandardMaterial color="#d8a2ff" metalness={1} roughness={0.25} />;

  const Lantern = ({ x }: { x: number }) => (
    <group position={[x, 3.85, 0]}>
      <mesh position={[0, 0.42, 0]}>{/* roof */}
        <coneGeometry args={[0.24, 0.22, 6]} />{metal}
      </mesh>
      <mesh position={[0, 0.58, 0]}><sphereGeometry args={[0.04, 16, 16]} />{gold}</mesh>
      <mesh position={[0, 0.12, 0]}>{/* glass */}
        <cylinderGeometry args={[0.2, 0.13, 0.42, 6, 1, true]} />
        <meshStandardMaterial color="#ffd6f2" emissive="#ff7ac8" emissiveIntensity={3.2} transparent opacity={0.9} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.13, 0.06, 0.1, 6]} />{metal}</mesh>
      <pointLight color="#ff6ec7" intensity={6} distance={6} position={[0, 0.1, 0]} />
    </group>
  );

  useFrame((state, dt) => {
    if (!group.current) return;
    group.current.rotation.y += dt * 0.25;
    group.current.position.y = -2.3 + Math.sin(state.clock.elapsedTime * 0.6) * 0.03;
  });

  return (
    <group ref={group} position={[0, -2.3, 0]}>
      <mesh geometry={shaft}>{metal}</mesh>
      {[0.55, 1.2, 3.69, 4.49].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[y < 1 ? 0.5 : y < 2 ? 0.36 : 0.16, 0.018, 12, 64]} />{gold}
        </mesh>
      ))}
      {[0, Math.PI].map((r) => (
        <group key={r} rotation={[0, r, 0]}>
          <mesh geometry={arm}>{metal}</mesh>
          <mesh geometry={curl}>{gold}</mesh>
          <Lantern x={1.05} />
        </group>
      ))}
      <mesh position={[0, 4.62, 0]}><sphereGeometry args={[0.07, 16, 16]} />{gold}</mesh>
    </group>
  );
}

export default function PoleScene({ scrollRef }: { scrollRef: React.RefObject<number> }) {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0.6, 7.2], fov: 38 }} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.15} />
      <spotLight position={[4, 6, 4]} angle={0.5} penumbra={1} intensity={60} color="#c084fc" />
      <spotLight position={[-5, 2, -3]} angle={0.6} penumbra={1} intensity={50} color="#ec4899" />
      <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.15}>
        <Pole scrollRef={scrollRef} />
      </Float>
      <ContactShadows position={[0, -2.32, 0]} opacity={0.6} scale={8} blur={2.6} far={3} color="#a855f7" />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} color="#a855f7" position={[3, 2, 3]} scale={[4, 4, 1]} />
        <Lightformer form="rect" intensity={2.5} color="#ec4899" position={[-3, 1, -2]} scale={[3, 5, 1]} />
        <Lightformer form="ring" intensity={2} color="#ffffff" position={[0, 5, 2]} scale={2} />
      </Environment>
      <EffectComposer>
        <Bloom intensity={1.1} luminanceThreshold={0.6} mipmapBlur />
      </EffectComposer>
    </Canvas>
  );
}
