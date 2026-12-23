/**
 * What this device can be asked to draw.
 *
 * none: no WebGL, or WebGL emulated on the CPU (one frame can take over a second)
 * low:  a real GPU on a modest device, or a visitor who asked to save data
 * high: everything else
 */
export type GpuTier = 'none' | 'low' | 'high';

const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

function detect(): GpuTier {
  try {
    // The flag makes browsers refuse a context they would have to emulate
    const gl = document
      .createElement('canvas')
      .getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return 'none';

    let name = String(gl.getParameter(gl.RENDERER));
    if (name === 'WebKit WebGL') {
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      if (info) name = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    }
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    if (SOFTWARE.test(name)) return 'none';
  } catch {
    return 'none';
  }

  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  const modest = (nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
  return modest || nav.connection?.saveData ? 'low' : 'high';
}

let tier: GpuTier | null = null;

/** Browser only. The answer is worked out once per page load. */
export const getGpuTier = (): GpuTier => (tier ??= detect());

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs fn once the browser has painted and has a spare moment. Returns a cancel function. */
export function whenIdle(fn: () => void, timeout = 1200) {
  if ('requestIdleCallback' in window) {
    const id = window.requestIdleCallback(fn, { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(fn, 200);
  return () => clearTimeout(id);
}
