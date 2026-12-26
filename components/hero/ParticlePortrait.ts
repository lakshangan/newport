import { createProgram } from '@/lib/miniGl';

/**
 * The hero photo drawn as a cloud of dots.
 *
 *  build  — the photo is dithered once on the CPU: bright areas get more dots, dark ones fewer.
 *  step   — a fragment shader moves every dot: pushed by the pointer, pulled home by a spring.
 *           Each texel of the state texture is one dot: offset from home (xy) and velocity (zw), in CSS px.
 *  draw   — one gl.POINTS call. The arrival (loose dust gathering into the photo) is a function of
 *           time in the vertex shader, so it costs nothing extra.
 */

/** Seconds from loose dust to finished portrait. */
export const GATHER_S = 2.3;
/** Pointer reach in CSS px. */
const REACH = 105;

const STEP_VERT = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const STEP_FRAG = `#version 300 es
precision highp float;
uniform highp sampler2D uState;
uniform highp sampler2D uHome;  // xy: place in the photo 0..1, zw: random
uniform vec4 uFit;              // photo on the stage: left, top, width, height
uniform vec4 uPointer;          // xy: position, z: presence, w: reach
uniform vec2 uPointerVel;
uniform vec4 uWave;             // xy: centre, z: radius, w: strength
uniform float uDt;
out vec4 next;

void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 s = texelFetch(uState, at, 0);
  vec4 home = texelFetch(uHome, at, 0);
  vec2 pos = uFit.xy + home.xy * uFit.zw + s.xy;

  vec2 away = pos - uPointer.xy;
  float d = length(away) + 0.001;
  vec2 dir = away / d;
  float near = exp(-(d * d) / (uPointer.w * uPointer.w * 0.45)) * uPointer.z;
  // Apart from the cursor, a little round it, and along with it
  vec2 force = (dir * 3400.0 + vec2(-dir.y, dir.x) * (home.z - 0.35) * 1900.0) * near * (0.5 + home.w);
  force += uPointerVel * near * 5.0;

  vec2 out2 = pos - uWave.xy;
  float r = length(out2) + 0.001;
  float front = (r - uWave.z) / 46.0;
  force += out2 / r * exp(-front * front) * uWave.w * 5200.0 * (0.4 + home.w);

  float k = mix(26.0, 74.0, home.z);
  vec2 vel = (s.zw + (force - s.xy * k) * uDt) * exp(-uDt * 1.15 * sqrt(k));
  next = vec4(s.xy + vel * uDt, vel);
}`;

const DRAW_VERT = `#version 300 es
precision highp float;
layout(location = 0) in vec4 aHome;
layout(location = 1) in vec4 aColor;  // rgb, and 1 on the person / 0 on the backdrop
uniform highp sampler2D uState;
uniform vec4 uFit;
uniform vec2 uStage;
uniform vec2 uTilt;
uniform float uDpr;
uniform float uCell;     // space between dots, in CSS px
uniform float uTime;
uniform float uGather;   // seconds since the dots started to gather
uniform float uThin;     // share of dots drawn; the rest grow to cover for the missing
out vec3 vColor;

void main() {
  int side = textureSize(uState, 0).x;
  vec4 s = texelFetch(uState, ivec2(gl_VertexID % side, gl_VertexID / side), 0);
  vec2 rnd = aHome.zw;
  vec2 home = uFit.xy + aHome.xy * uFit.zw;

  // GATHERING. Dots start as dust over the whole stage and curl in, the middle of the photo first.
  float late = length((aHome.xy - vec2(0.5, 0.3)) * vec2(1.3, 0.9)) * 0.75 + rnd.x * 0.6;
  float p = clamp((uGather - late) / ${(GATHER_S - 1.15).toFixed(2)}, 0.0, 1.0);
  float eased = 1.0 - pow(1.0 - p, 4.0);
  float loose = 1.0 - eased;
  vec2 dust = vec2(fract(rnd.x * 91.7 + rnd.y * 13.1), fract(rnd.y * 57.3 + rnd.x * 7.9)) * uStage * 1.3 - uStage * 0.15;
  dust += vec2(sin(uTime * 0.5 + rnd.x * 40.0), cos(uTime * 0.4 + rnd.y * 40.0)) * 14.0;
  vec2 path = home - dust;
  vec2 pos = mix(dust, home, eased) + vec2(-path.y, path.x) * loose * eased * 0.55;

  // At rest nothing is quite still, and a few dots stray from the figure like dust off it
  float stray = step(0.986, rnd.y) * aColor.a;
  vec2 wander = vec2(sin(uTime * (0.5 + rnd.x) + rnd.y * 40.0), cos(uTime * (0.4 + rnd.y) + rnd.x * 40.0));
  pos += wander * (uCell * 0.12 + stray * 9.0);
  // The figure stands in front of the backdrop
  pos += uTilt * mix(-5.0, 7.0, aColor.a);
  pos += s.xy;

  float moved = clamp(length(s.xy) / 60.0, 0.0, 1.0);
  float fast = clamp(length(s.zw) / 700.0, 0.0, 1.0);
  float light = mix(0.3, 1.0, eased) * (0.9 + 0.1 * sin(uTime * 1.4 + rnd.x * 60.0));
  vec3 lit = aColor.rgb * light;
  float lum = max(lit.r, max(lit.g, lit.b));
  // Dots on the move warm to the site's amber
  vColor = mix(lit, vec3(1.0, 0.62, 0.38) * (0.25 + lum * 0.95), max(moved * 0.75, fast * 0.6));

  gl_Position = vec4(pos / uStage * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = max(1.0, uCell * uDpr * (0.9 + 0.55 * lum) * (1.0 + loose * 0.5) / sqrt(uThin));
}`;

const DRAW_FRAG = `#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 color;
void main() {
  float a = smoothstep(0.5, 0.32, length(gl_PointCoord - 0.5));
  color = vec4(vColor * a, a);
}`;

export interface PortraitOptions {
  /** The photo, already loaded or by address. */
  photo: HTMLImageElement | string;
  /** White where the person is, black elsewhere. */
  mask: string;
  /** Dots across the full width of the photo. Higher is sharper, lower is dottier. */
  grid: number;
  /** Where the photo goes on a stage of this size: left, top, width, height. */
  fit: (stageW: number, stageH: number, aspect: number) => Fit;
  maxDpr: number;
  /** Draw at half speed while nobody is touching the portrait. For batteries. */
  thrifty?: boolean;
  /** Reduced motion: the finished portrait, not moving. */
  still: boolean;
  onTooSlow: () => void;
}

type Fit = [left: number, top: number, width: number, height: number];
type Dots = { grid: number; home: Float32Array; color: Uint8Array; count: number };

const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

function pixels(img: HTMLImageElement, w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  return ctx.getImageData(0, 0, w, h).data;
}

/** Turns the photo into dots with error diffusion, which spaces them evenly at any density. */
function buildDots(photo: HTMLImageElement, maskImg: HTMLImageElement, w: number): Dots {
  const h = Math.round((w * photo.naturalHeight) / photo.naturalWidth);
  const px = pixels(photo, w, h);
  const mask = pixels(maskImg, w, h);
  // A small, blurred copy: the backdrop's glow, so only what stands out from it (lettering, lines) is kept
  const sw = 74;
  const sh = Math.round((sw * h) / w);
  const soft = pixels(photo, sw, sh);

  const picked: number[] = [];
  let row = new Float32Array(w + 2);
  let below = new Float32Array(w + 2);
  const tone = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const back = y % 2 === 1;
    for (let n = 0; n < w; n++) {
      const x = back ? w - 1 - n : n;
      const i = y * w + x;
      const lum = (px[i * 4] * 0.299 + px[i * 4 + 1] * 0.587 + px[i * 4 + 2] * 0.114) / 255;
      const j = (Math.min(sh - 1, ((y * sh) / h) | 0) * sw + Math.min(sw - 1, ((x * sw) / w) | 0)) * 4;
      const glow = (soft[j] * 0.299 + soft[j + 1] * 0.587 + soft[j + 2] * 0.114) / 255;
      const person = mask[i * 4] / 255;
      // Person: shadows lifted so the dark sweater still reads. Backdrop: lettering plus a little dust.
      const lifted = Math.min(1, Math.pow(Math.max(0, lum - 0.02), 0.76) * 1.55);
      const figure = lifted * (0.72 + 0.28 * smooth(0.05, 0.6, lifted));
      const scenery = Math.min(1, smooth(0.03, 0.2, lum - glow) + glow * glow * 0.9 + 0.0016);
      // The photo's edges fade out instead of ending in a straight line of dots
      const edge = smooth(0, 0.07, x / w) * smooth(1, 0.93, x / w) * smooth(1, 0.9, y / h);
      const t = (figure * person + scenery * (1 - person)) * edge;
      tone[i] = t;
      // Half the tone is carried by how many dots there are, half by how bright each one is
      const want = Math.sqrt(t) * (0.34 + 0.66 * Math.sqrt(t)) + row[x + 1];
      const on = want > 0.5 ? 1 : 0;
      if (on) picked.push(i);
      const err = want - on;
      const dir = back ? -1 : 1;
      row[x + 1 + dir] += err * 0.4375;
      below[x + 1 - dir] += err * 0.1875;
      below[x + 1] += err * 0.3125;
      below[x + 1 + dir] += err * 0.0625;
    }
    [row, below] = [below, row];
    below.fill(0);
  }

  // Shuffled, so drawing only the first part gives a thinner portrait and not half of one
  for (let i = picked.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  const count = picked.length;
  const home = new Float32Array(count * 4);
  const color = new Uint8Array(count * 4);
  for (let n = 0; n < count; n++) {
    const i = picked[n];
    home[n * 4] = ((i % w) + 0.5 + (Math.random() - 0.5) * 0.4) / w;
    home[n * 4 + 1] = (((i / w) | 0) + 0.5 + (Math.random() - 0.5) * 0.4) / h;
    home[n * 4 + 2] = Math.random();
    home[n * 4 + 3] = Math.random();
    const peak = Math.max(px[i * 4], px[i * 4 + 1], px[i * 4 + 2], 1);
    const bright = (0.16 + 0.84 * Math.pow(tone[i], 0.72)) * 255;
    for (let c = 0; c < 3; c++) color[n * 4 + c] = Math.min(255, (px[i * 4 + c] / peak) * bright);
    color[n * 4 + 3] = mask[i * 4];
  }
  return { grid: w, home, color, count };
}

/** Under 8 frames a second for this long means the GPU can't cope. */
const SLOW_FRAMES = 24;
const SLOW_MS = 3000;

export class ParticlePortrait {
  private raf = 0;
  private running = false;
  private last = 0;
  private time = 0;
  private gather = 0;
  private gathering = false;
  private w = 1;
  private h = 1;
  private dpr = 1;
  private fit: Fit = [0, 0, 1, 1];
  private flip = 0;
  private share = 1;
  private frames = 0;
  private late = 0;
  private busyUntil = 0;
  private slowFrames = 0;
  private slowSince = 0;
  private pointer = { x: 0, y: 0, vx: 0, vy: 0, px: 0, py: 0, on: false, presence: 0 };
  private wave = { x: 0, y: 0, r: 0, amp: 0 };
  private tilt = { x: 0, y: 0 };

  /** Loads the photo and compiles the shaders. Rejects if this browser can't run it. */
  static async create(canvas: HTMLCanvasElement, opts: PortraitOptions) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 unavailable');
    if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) {
      throw new Error('Float render targets unavailable');
    }
    const [photo, mask, stepProgram, drawProgram] = await Promise.all([
      typeof opts.photo === 'string' ? loadImage(opts.photo) : opts.photo,
      loadImage(opts.mask),
      createProgram(gl, STEP_VERT, STEP_FRAG),
      createProgram(gl, DRAW_VERT, DRAW_FRAG),
    ]);
    return new ParticlePortrait(canvas, gl, stepProgram, drawProgram, buildDots(photo, mask, opts.grid), photo.naturalWidth / photo.naturalHeight, opts);
  }

  private uStep: (name: string) => WebGLUniformLocation | null;
  private uDraw: (name: string) => WebGLUniformLocation | null;
  private side: number;
  private homeTex: WebGLTexture;
  private states: { tex: WebGLTexture; fbo: WebGLFramebuffer }[];
  private dotsVao: WebGLVertexArrayObject;
  private emptyVao: WebGLVertexArrayObject;

  private constructor(
    private canvas: HTMLCanvasElement,
    private gl: WebGL2RenderingContext,
    private stepProgram: WebGLProgram,
    private drawProgram: WebGLProgram,
    private dots: Dots,
    private aspect: number,
    private opts: PortraitOptions,
  ) {
    const lookup = (program: WebGLProgram) => {
      const cache = new Map<string, WebGLUniformLocation | null>();
      return (name: string) => {
        if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
        return cache.get(name)!;
      };
    };
    this.uStep = lookup(stepProgram);
    this.uDraw = lookup(drawProgram);
    this.side = Math.ceil(Math.sqrt(dots.count));

    const texture = (internal: number, type: number, data: Float32Array | null) => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, internal, this.side, this.side, 0, gl.RGBA, type, data);
      for (const [key, value] of [
        [gl.TEXTURE_MIN_FILTER, gl.NEAREST],
        [gl.TEXTURE_MAG_FILTER, gl.NEAREST],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      return tex;
    };
    const homes = new Float32Array(this.side * this.side * 4);
    homes.set(dots.home);
    this.homeTex = texture(gl.RGBA32F, gl.FLOAT, homes);
    this.states = [0, 1].map(() => {
      const tex = texture(gl.RGBA16F, gl.HALF_FLOAT, null);
      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fbo };
    });
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error('Float render targets unavailable');
    }

    this.emptyVao = gl.createVertexArray()!;
    this.dotsVao = gl.createVertexArray()!;
    gl.bindVertexArray(this.dotsVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, dots.home, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, dots.color, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 0, 0);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    if (opts.still) this.gather = GATHER_S;
  }

  get count() {
    return this.dots.count;
  }

  resize(w: number, h: number) {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    this.dpr = Math.min(window.devicePixelRatio || 1, this.opts.maxDpr);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.fit = this.opts.fit(this.w, this.h, this.aspect);
    if (!this.running) this.draw();
  }

  /** Lets the dust gather into the portrait. */
  assemble() {
    this.gathering = true;
  }

  setPointer(x: number, y: number, on: boolean) {
    const p = this.pointer;
    if (on && !p.on) {
      // Arriving is not a movement
      p.px = x;
      p.py = y;
    }
    p.x = x;
    p.y = y;
    p.on = on;
  }

  burst(x: number, y: number) {
    if (!this.opts.still) this.wave = { x, y, r: 0, amp: 1 };
  }

  private step(dt: number) {
    const { gl, pointer: p, wave, uStep: u } = this;
    const ease = 1 - Math.exp(-dt * 14);
    p.vx += ((p.x - p.px) / dt - p.vx) * ease;
    p.vy += ((p.y - p.py) / dt - p.vy) * ease;
    p.px = p.x;
    p.py = p.y;
    p.presence += ((p.on ? 1 : 0) - p.presence) * (1 - Math.exp(-dt * 7));
    wave.r += dt * 900;
    wave.amp *= Math.exp(-dt * 2.6);
    const lazy = 1 - Math.exp(-dt * 3);
    this.tilt.x += ((p.on ? (p.x / this.w) * 2 - 1 : 0) - this.tilt.x) * lazy;
    this.tilt.y += ((p.on ? (p.y / this.h) * 2 - 1 : 0) - this.tilt.y) * lazy;

    const from = this.states[this.flip];
    this.flip = 1 - this.flip;
    gl.useProgram(this.stepProgram);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.states[this.flip].fbo);
    gl.viewport(0, 0, this.side, this.side);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(this.emptyVao);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.homeTex);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, from.tex);
    gl.uniform1i(u('uState'), 0);
    gl.uniform1i(u('uHome'), 1);
    gl.uniform4f(u('uFit'), ...this.fit);
    gl.uniform4f(u('uPointer'), p.x, p.y, p.presence, REACH);
    const cap = Math.min(1, 1400 / (Math.hypot(p.vx, p.vy) + 1));
    gl.uniform2f(u('uPointerVel'), p.vx * cap, p.vy * cap);
    gl.uniform4f(u('uWave'), wave.x, wave.y, wave.r, wave.amp > 0.02 ? wave.amp : 0);
    gl.uniform1f(u('uDt'), dt);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private draw() {
    const { gl, uDraw: u } = this;
    gl.useProgram(this.drawProgram);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.bindVertexArray(this.dotsVao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.states[this.flip].tex);
    gl.uniform1i(u('uState'), 0);
    gl.uniform4f(u('uFit'), ...this.fit);
    gl.uniform2f(u('uStage'), this.w, this.h);
    gl.uniform2f(u('uTilt'), this.tilt.x, this.tilt.y);
    gl.uniform1f(u('uDpr'), this.dpr);
    gl.uniform1f(u('uCell'), this.fit[2] / this.dots.grid);
    gl.uniform1f(u('uTime'), this.time);
    gl.uniform1f(u('uGather'), this.gather);
    gl.uniform1f(u('uThin'), this.share);
    gl.drawArrays(gl.POINTS, 0, Math.floor(this.dots.count * this.share));
  }

  /** Thins the cloud on GPUs that can't hold about 45 fps. */
  private pace(ms: number) {
    if (ms > 22) this.late++;
    if (++this.frames < 40) return;
    // Most frames late, not just one hitch from something else on the page
    if (this.late > 24 && this.share > 0.4) this.share *= 0.75;
    this.frames = 0;
    this.late = 0;
  }

  private tooSlow(now: number) {
    if (this.slowFrames++ === 0) this.slowSince = now;
    if (this.slowFrames <= SLOW_FRAMES) return false;
    this.slowFrames = 0;
    return now - this.slowSince > SLOW_MS;
  }

  private loop = (now: number) => {
    if (!this.running) return;
    if (this.tooSlow(now)) {
      this.pause();
      this.opts.onTooSlow();
      return;
    }
    const ms = now - this.last;
    if (this.pointer.on || this.wave.amp > 0.02 || this.gather < GATHER_S) this.busyUntil = now + 2000;
    const resting = this.opts.thrifty && now > this.busyUntil;
    if (resting && ms < 30) {
      this.raf = requestAnimationFrame(this.loop);
      return;
    }
    this.last = now;
    if (ms > 0) {
      const dt = Math.min(1 / 30, ms / 1000);
      this.time += dt;
      if (this.gathering) this.gather += dt;
      if (!resting) this.pace(ms);
      this.step(dt);
      this.draw();
    }
    this.raf = requestAnimationFrame(this.loop);
  };

  play() {
    if (this.running) return;
    if (this.opts.still) return this.draw();
    this.running = true;
    this.slowFrames = 0;
    this.frames = 0;
    this.late = 0;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  pause() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.pause();
    const { gl } = this;
    this.states.forEach(({ tex, fbo }) => {
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fbo);
    });
    gl.deleteTexture(this.homeTex);
    gl.deleteVertexArray(this.dotsVao);
    gl.deleteVertexArray(this.emptyVao);
    gl.deleteProgram(this.stepProgram);
    gl.deleteProgram(this.drawProgram);
  }
}
