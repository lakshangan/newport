import * as THREE from 'three';
import { DESKTOP_PORTRAIT_SRC } from '@/lib/heroImages';
import { PortraitAssembly } from './PortraitAssembly';

/**
 * TransmissionEngine
 *  pass 1 — Lakshan Ganesan's studio portrait rendered with interactive 3D perspective,
 *           dynamic contrast bloom, and pulse displacement into a render target.
 *  pass 2 — the scene is re-drawn as a grid of monospace glyphs sampled from a runtime
 *           glyph atlas. A circular "decoder lens" around the pointer shows the true render
 *           with chromatic aberration and warm amber rim; a click sends a scrambling shockwave
 *           through the grid.
 *  intro  — while `setIntro` is below 1, pass 2 is redirected into a texture and shown on a field
 *           of 3D blocks that fly in and lock together into the finished frame.
 */

export const GLYPH_SETS = {
  ascii: ' .:-=+*oxX#%@',
  binary: ' .·:01',
  blocks: ' ·░▒▓█',
} as const;

export type GlyphSet = keyof typeof GLYPH_SETS;

const VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const SCENE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uImage;
uniform vec2 uRes;
uniform vec2 uImageRes;
uniform float uTime;
uniform float uBloom;
uniform float uYaw;
uniform float uPitch;
uniform float uPulse;
varying vec2 vUv;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 frag = vUv * uRes;
  vec2 uv = (frag - 0.5 * uRes) / uRes.y;

  // Interactive 3D perspective parallax & tilt from yaw & pitch
  float yawAngle = sin(uYaw) * 0.11;
  float pitchAngle = (uPitch - 0.28) * 0.11;

  // Perspective warp
  uv.x += uv.x * (uv.y * 0.28) * yawAngle;
  uv.x += yawAngle * 0.32;
  uv.y -= pitchAngle * 0.32;

  // Aspect ratio fitting (landscape widescreen format)
  float imgAspect = uImageRes.x / uImageRes.y;
  float screenAspect = uRes.x / uRes.y;

  float scale = 0.96 + 0.16 * uBloom;
  vec2 imgUv;

  if (screenAspect > imgAspect) {
    // Widescreen viewport: screen is wider than image (scale based on height)
    imgUv.y = (uv.y / scale) + 0.5;
    imgUv.x = (uv.x / (scale * imgAspect)) + 0.5;
  } else {
    // Narrower viewport: screen is taller than image (scale based on width)
    imgUv.x = (uv.x / (scale * screenAspect)) + 0.5;
    imgUv.y = (uv.y * imgAspect / (scale * screenAspect)) + 0.5;
  }

  // 4-step luminance-driven 3D relief parallax offset
  vec2 parallaxDir = vec2(yawAngle, -pitchAngle) * 0.032;
  if (imgUv.x >= 0.02 && imgUv.x <= 0.98 && imgUv.y >= 0.02 && imgUv.y <= 0.98) {
    vec2 curUv = imgUv;
    for (int i = 0; i < 4; i++) {
      vec3 sCol = texture2D(uImage, clamp(curUv, 0.001, 0.999)).rgb;
      float sLum = dot(sCol, vec3(0.299, 0.587, 0.114));
      float depth = smoothstep(0.08, 0.92, sLum);
      curUv = imgUv - parallaxDir * (depth - 0.35) * 0.65;
    }
    imgUv = curUv;
  }

  // Holographic wave displacement on click pulse
  if (uPulse > 0.005) {
    float wave = sin(imgUv.y * 28.0 - uTime * 18.0) * uPulse * 0.015;
    imgUv.x += wave;
  }

  // Edge falloff mask
  float mask = smoothstep(0.0, 0.05, imgUv.x) * smoothstep(1.0, 0.95, imgUv.x) *
               smoothstep(0.0, 0.05, imgUv.y) * smoothstep(1.0, 0.95, imgUv.y);

  vec3 col = vec3(0.008, 0.008, 0.008);

  if (imgUv.x >= 0.0 && imgUv.x <= 1.0 && imgUv.y >= 0.0 && imgUv.y <= 1.0) {
    vec3 tex = texture2D(uImage, imgUv).rgb;
    
    // High-contrast monochromatic black & white balance
    float lum = dot(tex, vec3(0.299, 0.587, 0.114));
    
    // Bloom lifts the shadows and boosts highlight illumination
    lum = mix(pow(lum, 1.15) * 0.9, pow(lum, 0.85) * 1.3, uBloom);
    
    // Warm amber rim glow at silhouette edges
    vec3 amberRim = vec3(0.98, 0.62, 0.35) * pow(lum, 2.2) * 0.22;

    // Blend luminance with rich tones from original studio image
    col = mix(vec3(lum), tex, 0.75) + amberRim;
    col *= mask;
  }

  // Subtle ambient background backlight in warm portfolio tone
  col += vec3(0.98, 0.55, 0.28) * (1.0 - length(uv)) * 0.028;

  // Fine film grain
  col += (hash21(frag + fract(uTime)) - 0.5) * 0.01;
  
  gl_FragColor = vec4(col, 1.0);
}`;

const ASCII_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uScene;
uniform sampler2D uAtlas;
uniform vec2 uRes;
uniform float uGlyphs;
uniform float uCell;
uniform vec2 uPointer;
uniform float uGlowR;
uniform vec2 uLensC;
uniform float uLensR;
uniform float uRing;
uniform float uRingAmp;
uniform float uTime;
uniform float uFlicker;
uniform vec3 uInk;
uniform vec3 uAccent;
varying vec2 vUv;

float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;

  // Base layer: Crisp, clear 3D-parallaxed portrait image
  vec3 clearCol = texture2D(uScene, uv).rgb;

  // Compute quantized pixelated / glyph cells (ASCII, Binary 01, or Blocks)
  vec2 cs = vec2(uCell * 0.62, uCell);
  vec2 cell = floor(frag / cs);
  vec2 center = (cell + 0.5) * cs;
  vec2 local = fract(frag / cs);

  vec3 sc = texture2D(uScene, center / uRes).rgb;
  float lum = dot(sc, vec3(0.299, 0.587, 0.114));
  lum = smoothstep(0.03, 0.96, lum);

  float dp = length(center - uPointer);
  float glow = uGlowR > 0.0 ? smoothstep(uGlowR * 1.4, uGlowR * 0.15, dp) : 0.0;
  float ring = exp(-pow((dp - uRing) / (uCell * 4.0), 2.0)) * uRingAmp;

  float tick = floor(uTime * 14.0);
  float h = hash21(cell + tick * 0.37);
  float scramble = step(1.0 - clamp(ring * 0.95 + uFlicker * lum * 0.08, 0.0, 1.0), h);

  float idx = floor(clamp(lum + glow * 0.12, 0.0, 1.0) * (uGlyphs - 1.0) + 0.5);
  float rnd = 1.0 + floor(hash21(cell * 1.7 + tick) * (uGlyphs - 1.0));
  idx = mix(idx, rnd, scramble);

  vec2 auv = vec2((idx + local.x) / uGlyphs, local.y);
  float g = texture2D(uAtlas, auv).r;
  float heat = clamp(glow * 0.65 + ring * 1.2 + scramble * 0.55, 0.0, 1.0);
  vec3 tint = mix(uInk, uAccent, heat);
  tint = mix(tint, sc * 1.3, 0.22);
  vec3 glyphCol = vec3(0.025, 0.024, 0.028) + tint * g * (0.32 + lum * 1.05 + glow * 0.28);

  // Subtle scanlines on glyph layer inside lens
  glyphCol *= 0.93 + 0.07 * sin(frag.y * 1.6);

  vec3 col = clearCol;

  // Click shockwave ripples brief glyph scramble across clear portrait
  if (ring > 0.02) {
    col = mix(col, glyphCol, clamp(ring * 1.2, 0.0, 1.0));
  }

  // Hover Lens (Inverted): Reveals pixelated ASCII / Binary / Blocks inside the loupe
  vec2 lv = frag - uLensC;
  float ld = length(lv);
  if (uLensR > 0.5) {
    float inside = 1.0 - smoothstep(uLensR - 1.5, uLensR + 1.5, ld);
    vec2 dir = lv / max(ld, 1e-3);
    float normR = clamp(ld / uLensR, 0.0, 1.0);
    float edge = smoothstep(0.55, 1.0, normR);

    // Subtle glass curvature + chromatic dispersion near the lens rim
    vec3 lensGlyph = mix(glyphCol, glyphCol * vec3(1.06, 0.98, 0.92), edge * 0.5);
    col = mix(col, lensGlyph, inside);

    float rim = smoothstep(2.0, 0.0, abs(ld - uLensR));
    col += uAccent * rim * 0.95; // Warm amber optical rim glow
  }

  // Soft perimeter vignette
  vec2 q = uv - 0.5;
  col *= 1.0 - dot(q, q) * 0.65;
  gl_FragColor = vec4(col, 1.0);
}`;

/** Fewer than 10 frames a second over this many frames means the GPU can't cope. */
const SLOW_FRAMES = 15;
const SLOW_MS = SLOW_FRAMES * 100;

export interface EngineOptions {
  font: string;
  quality: 'low' | 'high';
  onPortrait?: () => void;
  /** Called once if the scene can't hold a usable frame rate; the caller should dispose it. */
  onTooSlow?: () => void;
}

/** While the blocks are in flight the portrait on them is frozen; it goes live again here. */
const LIVE_FROM = 0.74;

export type EngineStats = { fps: number; scale: number; cell: number };

export class TransmissionEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private quad: THREE.Mesh;
  private sceneRT: THREE.WebGLRenderTarget;
  private sceneMat: THREE.ShaderMaterial;
  private asciiMat: THREE.ShaderMaterial;
  private atlas: THREE.CanvasTexture | null = null;
  private portraitTexture: THREE.Texture | null = null;
  private raf = 0;
  private slowFrames = 0;
  private slowSince = 0;
  private running = false;
  private start = performance.now();
  private last = performance.now();
  private frameTimes: number[] = [];
  private dpr = 1;
  private w = 1;
  private h = 1;
  private scale = 1.0;
  private maxScale = 1.5;
  private staticMode = false;
  private dirty = true;
  private font: string;

  state = {
    bloom: 0.3,
    yaw: 0.0,
    pitch: 0.28,
    cell: 16,
    lensR: 0,
    decode: 0,
  };

  private pointer = { x: -9999, y: -9999, sx: -9999, sy: -9999, r: 0 };
  private ring = { r: 0, amp: 0 };
  private pulse = 0;
  private intro = 1;
  private frameStale = true; // the texture on the intro blocks needs redrawing
  private assembly: PortraitAssembly | null = null;
  private frameRT: THREE.WebGLRenderTarget | null = null;
  private autoYaw = 0;
  stats: EngineStats = { fps: 60, scale: 0.6, cell: 16 };

  constructor(canvas: HTMLCanvasElement, private opts: EngineOptions) {
    this.font = opts.font;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: window.devicePixelRatio < 2, // smooths the 3D intro's block edges
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.sceneRT = new THREE.WebGLRenderTarget(2, 2, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
    });

    // Load Lakshan's widescreen hero portrait texture
    const textureLoader = new THREE.TextureLoader();
    this.portraitTexture = textureLoader.load(DESKTOP_PORTRAIT_SRC, (tex) => {
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      if (tex.image && tex.image.width && tex.image.height) {
        this.sceneMat.uniforms.uImageRes.value.set(tex.image.width, tex.image.height);
      }
      this.sceneMat.uniforms.uImage.value = tex;
      this.dirty = true;
      this.frameStale = true;
      opts.onPortrait?.();
    }, undefined, () => opts.onPortrait?.());

    this.sceneMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: SCENE_FRAG,
      uniforms: {
        uImage: { value: this.portraitTexture },
        uRes: { value: new THREE.Vector2(2, 2) },
        uImageRes: { value: new THREE.Vector2(1024, 576) },
        uTime: { value: 0 },
        uBloom: { value: 0.3 },
        uYaw: { value: 0 },
        uPitch: { value: 0.28 },
        uPulse: { value: 0 },
      },
      depthTest: false,
      depthWrite: false,
    });

    this.asciiMat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: ASCII_FRAG,
      uniforms: {
        uScene: { value: this.sceneRT.texture },
        uAtlas: { value: null },
        uRes: { value: new THREE.Vector2(2, 2) },
        uGlyphs: { value: 1 },
        uCell: { value: 16 },
        uPointer: { value: new THREE.Vector2(-9999, -9999) },
        uGlowR: { value: 0 },
        uLensC: { value: new THREE.Vector2() },
        uLensR: { value: 0 },
        uRing: { value: 0 },
        uRingAmp: { value: 0 },
        uTime: { value: 0 },
        uFlicker: { value: 1 },
        uInk: { value: new THREE.Vector3(0.92, 0.90, 0.86) }, // Warm off-white #E8E5DF
        uAccent: { value: new THREE.Vector3(1.0, 0.635, 0.4) }, // Warm brand amber #FFA266
      },
      depthTest: false,
      depthWrite: false,
    });

    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.asciiMat);
    this.scene.add(this.quad);
    this.setGlyphs('ascii');
  }

  setGlyphs(set: GlyphSet) {
    const chars = [...GLYPH_SETS[set]];
    const cw = 40;
    const ch = 64;
    const c = document.createElement('canvas');
    c.width = cw * chars.length;
    c.height = ch;
    const g = c.getContext('2d')!;
    g.fillStyle = '#000';
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `500 50px ${this.font}`;
    chars.forEach((chr, i) => g.fillText(chr, i * cw + cw / 2, ch / 2 + 2));
    this.atlas?.dispose();
    this.atlas = new THREE.CanvasTexture(c);
    this.atlas.minFilter = THREE.LinearFilter;
    this.atlas.magFilter = THREE.LinearFilter;
    this.atlas.generateMipmaps = false;
    this.asciiMat.uniforms.uAtlas.value = this.atlas;
    this.asciiMat.uniforms.uGlyphs.value = chars.length;
    this.dirty = true;
  }

  resize(w: number, h: number) {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    this.dpr = Math.min(window.devicePixelRatio || 1, this.opts.quality === 'low' ? 1 : 1.5);
    this.maxScale = this.dpr;
    this.scale = this.maxScale;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.w, this.h, false);
    this.asciiMat.uniforms.uRes.value.set(this.w * this.dpr, this.h * this.dpr);
    this.frameRT?.setSize(Math.floor(this.w * this.dpr), Math.floor(this.h * this.dpr));
    this.sizeSceneTarget();
    this.dirty = true;
    this.frameStale = true;
  }

  private sizeSceneTarget() {
    const sw = Math.max(2, Math.round(this.w * this.scale));
    const sh = Math.max(2, Math.round(this.h * this.scale));
    this.sceneRT.setSize(sw, sh);
    this.sceneMat.uniforms.uRes.value.set(sw, sh);
  }

  setStatic(v: boolean) {
    this.staticMode = v;
    this.asciiMat.uniforms.uFlicker.value = v ? 0 : 1;
    this.dirty = true;
  }

  setState(s: Partial<TransmissionEngine['state']>) {
    Object.assign(this.state, s);
    this.dirty = true;
  }

  setPointer(x: number, y: number, active: boolean) {
    this.pointer.x = x;
    this.pointer.y = y;
    if (this.pointer.sx < -999) {
      this.pointer.sx = x;
      this.pointer.sy = y;
    }
    this.state.lensR = active ? (this.w < 700 ? 96 : 145) : 0;
    this.dirty = true;
  }

  nudgeYaw(dx: number) {
    this.state.yaw += dx;
    this.dirty = true;
  }

  pulseAt(x: number, y: number) {
    this.pointer.x = x;
    this.pointer.y = y;
    this.ring.r = 0;
    this.ring.amp = 1;
    this.pulse = 1;
    this.dirty = true;
  }

  /** 0 = blocks scattered deep in space, 1 = the normal flat hero. */
  setIntro(v: number) {
    this.intro = v;
    this.dirty = true;
    if (v < 1 && !this.assembly) {
      this.frameRT = new THREE.WebGLRenderTarget(
        Math.floor(this.w * this.dpr),
        Math.floor(this.h * this.dpr),
        { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false },
      );
      this.assembly = new PortraitAssembly(this.frameRT.texture, this.opts.quality);
      this.frameStale = true;
    } else if (v >= 1) {
      this.disposeIntro();
    }
  }

  /** Sends the glyph shockwave out from the pointer, or the centre if it hasn't moved yet. */
  landingPulse() {
    const p = this.pointer;
    if (p.sx < -999) {
      p.x = p.sx = this.w / 2;
      p.y = p.sy = this.h / 2;
    }
    this.pulseAt(p.x, p.y);
  }

  private disposeIntro() {
    this.assembly?.dispose();
    this.frameRT?.dispose();
    this.assembly = null;
    this.frameRT = null;
  }

  private frame(now: number) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const t = (now - this.start) / 1000;

    const holding = !!this.assembly && this.intro < LIVE_FROM;

    if (!this.assembly) this.frameTimes.push(dt); // resolution only adapts to the normal render
    if (this.frameTimes.length > 40) {
      const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
      this.frameTimes.length = 0;
      this.stats.fps = Math.round(1 / Math.max(avg, 1e-3));
      if (!this.staticMode) {
        if (avg > 0.024 && this.scale > 0.75) {
          this.scale = Math.max(0.75, this.scale - 0.1);
          this.sizeSceneTarget();
        } else if (avg < 0.0135 && this.scale < this.maxScale) {
          this.scale = Math.min(this.maxScale, this.scale + 0.05);
          this.sizeSceneTarget();
        }
      }
      this.stats.scale = this.scale;
    }

    const ease = this.staticMode ? 1 : 1 - Math.pow(0.001, dt);
    const p = this.pointer;
    p.sx += (p.x - p.sx) * ease;
    p.sy += (p.y - p.sy) * ease;
    p.r += (this.state.lensR - p.r) * (this.staticMode ? 1 : 1 - Math.pow(0.02, dt));
    if (!this.staticMode && !holding) this.autoYaw += dt * 0.06;
    this.ring.r += dt * Math.max(this.w, this.h) * 0.55;
    this.ring.amp *= Math.pow(0.3, dt);
    this.pulse *= Math.pow(0.12, dt);

    const s = this.sceneMat.uniforms;
    const pointerNormX = p.sx < -999 ? 0 : (p.sx / Math.max(1, this.w) - 0.5) * 2;
    const pointerNormY = p.sy < -999 ? 0 : (p.sy / Math.max(1, this.h) - 0.5) * 2;
    const lensFactor = Math.min(1, p.r / 90);
    s.uTime.value = this.staticMode ? 0 : t;
    s.uBloom.value = this.state.bloom;
    s.uYaw.value = this.state.yaw + this.autoYaw + pointerNormX * 0.16 * lensFactor;
    s.uPitch.value = this.state.pitch - pointerNormY * 0.14 * lensFactor;
    s.uPulse.value = this.pulse;

    const d = this.dpr;
    const decode = this.state.decode;
    const diag = Math.hypot(this.w, this.h);
    const cx = p.sx < -999 ? this.w / 2 : p.sx;
    const cy = p.sy < -999 ? this.h / 2 : p.sy;
    const lensX = cx + (this.w / 2 - cx) * decode;
    const lensY = cy + (this.h / 2 - cy) * decode;
    const lensR = p.r + (diag * 0.62 - p.r) * decode;

    const a = this.asciiMat.uniforms;
    a.uTime.value = this.staticMode ? 0 : t;
    a.uCell.value = this.state.cell * d;
    a.uPointer.value.set(p.sx * d, (this.h - p.sy) * d);
    a.uGlowR.value = p.r * d;
    a.uLensC.value.set(lensX * d, (this.h - lensY) * d);
    a.uLensR.value = lensR * d;
    a.uRing.value = this.ring.r * d;
    a.uRingAmp.value = this.ring.amp;
    this.stats.cell = this.state.cell;

    if (!holding || this.frameStale) {
      this.quad.material = this.sceneMat;
      this.renderer.setRenderTarget(this.sceneRT);
      this.renderer.render(this.scene, this.camera);
      this.quad.material = this.asciiMat;
      this.renderer.setRenderTarget(this.frameRT);
      this.renderer.render(this.scene, this.camera);
      this.frameStale = false;
    }
    if (this.assembly) {
      this.assembly.update(this.intro, this.w / this.h);
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.assembly.scene, this.camera);
    }
    this.dirty = false;
  }

  private tooSlow(now: number) {
    if (this.slowFrames++ === 0) this.slowSince = now;
    if (this.slowFrames <= SLOW_FRAMES) return false;
    const slow = now - this.slowSince > SLOW_MS;
    this.slowFrames = 0;
    return slow;
  }

  private loop = (now: number) => {
    if (!this.running) return;
    if (this.tooSlow(now)) {
      this.pause();
      this.opts.onTooSlow?.();
      return;
    }
    const settling = Math.abs(this.pointer.r - this.state.lensR) > 0.5 || this.ring.amp > 0.01;
    // Behind the preloader: draw once to warm up the shaders, then leave the GPU alone
    const waiting = !!this.assembly && this.intro === 0 && !this.frameStale;
    if (!waiting && (!this.staticMode || this.dirty || settling)) this.frame(now);
    else this.last = now;
    this.raf = requestAnimationFrame(this.loop);
  };

  play() {
    if (this.running) return;
    this.running = true;
    this.slowFrames = 0;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  pause() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.pause();
    this.disposeIntro();
    this.sceneRT.dispose();
    this.sceneMat.dispose();
    this.asciiMat.dispose();
    this.atlas?.dispose();
    this.portraitTexture?.dispose();
    this.quad.geometry.dispose();
    this.renderer.dispose();
  }
}
