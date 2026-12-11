/** Shared, mutable scroll state for the hero (read inside the WebGL loop, no React re-renders).
 *  progress: raw scroll progress 0→1, smooth: eased value the camera and shaders use. */
export const heroState = { progress: 0, smooth: 0, reveal: 0 };
