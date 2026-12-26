const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

function detect(): boolean {
  try {
    // The flag makes browsers refuse a context they would have to emulate on the CPU
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    let name = String(gl.getParameter(gl.RENDERER));
    if (name === 'WebKit WebGL') {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      if (info) name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !SOFTWARE.test(name);
  } catch {
    return false;
  }
}

let supported: boolean | null = null;

/** False when WebGL is missing or emulated on the CPU, where a frame can take over a second. Browser only. */
export const canUse3D = (): boolean => (supported ??= detect());
