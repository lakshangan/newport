import type { Camera, Object3D, WebGLRenderer } from 'three';

const GIVE_UP_MS = 4000;

/**
 * Compiles every shader in a scene on the GPU driver's own threads and resolves once they are ready.
 * Drawing a scene before that freezes the page until the compile is done.
 */
export function warmUp(gl: WebGLRenderer, scene: Object3D, camera: Camera): Promise<void> {
  // Reading compile logs back forces the driver to finish on the spot
  gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
  const programs = [...gl.compile(scene, camera)].map(
    (material) => (gl.properties.get(material) as { currentProgram?: { isReady(): boolean } }).currentProgram,
  );
  const deadline = performance.now() + GIVE_UP_MS;
  return new Promise((resolve) => {
    const check = () => {
      if (performance.now() > deadline || programs.every((p) => !p || p.isReady())) resolve();
      else setTimeout(check, 16);
    };
    check();
  });
}
