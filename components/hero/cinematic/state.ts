/**
 * Shared camera / effect state for the cinematic hero.
 * The GSAP ScrollTrigger timeline (scrub) tweens these values; the R3F frame loop only reads them,
 * so scrolling never triggers React re-renders and every value reverses when scrolling back up.
 */
export const CAM0 = {
  p: 0, // linear scroll progress 0..1 (drives time-based sequencing inside the environment)
  zoom: 1, // 1 = whole portrait fits the screen; smaller = closer
  tx: 0, // camera target on the portrait plane (world units; plane is PLANE tall, centred at 0)
  ty: 0,
  orbit: 0, // horizontal orbit angle in radians (kept small: this is parallax, not a 360° turn)
  lift: 0, // vertical orbit
  shift: 0, // lens shift (film offset) to place him left/right of the captions without perspective change
  depth: 0.45, // depth displacement strength
  fov: 32,
  focus: 0, // 0 = sharp layers, 1 = strongly defocused foreground/background bokeh
  light: 0, // purple key light on the face
  sweep: 0, // purple light sweep across the face (0..1)
  dissolve: 0, // subject dissolve into light
  env: 0, // blend into the architectural lighting scene
};
export type CamState = typeof CAM0;
export const cam: CamState & { reveal: number } = { ...CAM0, reveal: 0 };
export const resetCam = () => Object.assign(cam, CAM0);
export const PLANE = 4; // portrait plane height in world units (the photo is square)
