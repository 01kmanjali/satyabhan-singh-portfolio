import * as THREE from "three";

/** Procedural heritage twin-lantern pole (height ≈ 4.62 units). Returns the group and its lantern glass meshes. */
export function buildHeritagePole(opts: { arms?: number; metal?: THREE.Material; trim?: THREE.Material } = {}) {
  const arms = opts.arms ?? 2;
  const metal = opts.metal ?? new THREE.MeshStandardMaterial({ color: 0x15111c, metalness: 0.9, roughness: 0.32 });
  const trim = opts.trim ?? new THREE.MeshStandardMaterial({ color: 0xb89cd8, metalness: 1, roughness: 0.25 });
  const g = new THREE.Group();
  const prof: [number, number][] = [[0, 0], [0.62, 0], [0.62, 0.08], [0.55, 0.12], [0.55, 0.5], [0.48, 0.55], [0.5, 0.62], [0.36, 0.72], [0.3, 1.1], [0.36, 1.16], [0.36, 1.22], [0.2, 1.3], [0.16, 1.5], [0.12, 3.6], [0.16, 3.66], [0.16, 3.72], [0.11, 3.78], [0.1, 4.4], [0.15, 4.46], [0.15, 4.52], [0.08, 4.6], [0, 4.62]];
  g.add(new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 32), metal));
  ([[0.55, 0.5], [1.2, 0.36], [3.69, 0.16]] as const).forEach(([y, r]) => {
    const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 40), trim); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t);
  });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0xfff2e0, emissive: 0xffd9b0, emissiveIntensity: 0, roughness: 0.2, toneMapped: false });
  const armCurve = new THREE.CubicBezierCurve3(new THREE.Vector3(0, 4.0, 0), new THREE.Vector3(0.3, 4.6, 0), new THREE.Vector3(0.9, 4.65, 0), new THREE.Vector3(1.05, 4.35, 0));
  const armGeo = new THREE.TubeGeometry(armCurve, 24, 0.035, 8);
  const curlPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * Math.PI * 2.2, r = 0.22 * (1 - t * 0.8); curlPts.push(new THREE.Vector3(0.35 + Math.cos(a) * r, 4.05 + Math.sin(a) * r, 0)); }
  const curlGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curlPts), 40, 0.02, 6);
  for (let k = 0; k < arms; k++) {
    const ag = new THREE.Group(); ag.rotation.y = (k / arms) * Math.PI * 2;
    ag.add(new THREE.Mesh(armGeo, metal), new THREE.Mesh(curlGeo, trim));
    const L = new THREE.Group(); L.position.set(1.05, 3.85, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.24, 6), metal); roof.position.y = 0.43;
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.13, 0.42, 6), glassMat); glass.position.y = 0.12;
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.05, 0.1, 6), metal); bot.position.y = -0.14;
    L.add(roof, glass, bot); ag.add(L); g.add(ag);
  }
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), trim); top.position.y = 4.62; g.add(top);
  return { group: g, glassMat };
}
