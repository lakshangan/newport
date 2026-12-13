/**
 * Portrait blocks — shaders and geometry for "an image as a field of 3D blocks".
 *
 * Shared by the desktop hero (PortraitAssembly, three.js) and the mobile hero
 * (MobilePortrait, plain WebGL), so this file must not import three.
 *
 * Every block's front face samples the finished image, and at progress 1 the blocks sit flush on
 * a plane that exactly fills the camera. The last 3D frame therefore matches the flat image.
 */

const FOV = 40;
/** Distance at which a plane of height 2 exactly fills the view. Also the focal length. */
const CAMERA_Z = (1 / Math.tan((FOV * Math.PI) / 360)).toFixed(6);

export interface BlockOptions {
  cols: number;
  rows: number;
  debris: number;
  /** Inner radius and extra spread of the shards that stream past the camera. */
  debrisRadius: [number, number];
  /** GLSL body of `vec3 frameColor(vec2 uv)`: the flat image at view position uv. */
  frameColor: string;
}

const f = (n: number) => n.toFixed(4);

export const blockVertexShader = (o: BlockOptions) => /* glsl */ `
#define CAMERA_Z ${CAMERA_Z}
#define GRID vec2(${f(o.cols)}, ${f(o.rows)})
attribute vec2 aCell;
attribute vec4 aRand;
attribute float aDebris;
uniform sampler2D uFrame;
uniform float uProgress;
uniform float uDolly;
uniform float uAspect;
varying vec2 vUv;
varying vec2 vFace;
varying float vFront;
varying float vLight;
varying float vFlight;
varying float vDepth;
varying float vDebris;

${o.frameColor}

mat3 axisAngle(vec3 a, float r) {
  float s = sin(r), c = cos(r), o = 1.0 - c;
  return mat3(
    o * a.x * a.x + c,       o * a.x * a.y + a.z * s, o * a.z * a.x - a.y * s,
    o * a.x * a.y - a.z * s, o * a.y * a.y + c,       o * a.y * a.z + a.x * s,
    o * a.z * a.x + a.y * s, o * a.y * a.z - a.x * s, o * a.z * a.z + c);
}

void main() {
  vec3 n = normal;
  vec3 p;
  vec3 axis = normalize(aRand.yzw - 0.5 + 0.001);
  vDebris = aDebris;
  vFace = uv;
  vFront = step(0.5, normal.z);

  if (aDebris > 0.5) {
    // Shards streaming past the camera
    float travel = fract(aRand.x + uProgress * 1.25);
    float life = smoothstep(0.0, 0.2, travel) * (1.0 - smoothstep(0.6, 0.9, uProgress));
    mat3 r = axisAngle(axis, aRand.w * 6.0 + uProgress * 9.0);
    p = r * (position * (0.018 + 0.05 * aRand.y) * life);
    n = r * n;
    float ang = aRand.z * 6.2832;
    p += vec3(vec2(cos(ang), sin(ang)) * (${f(o.debrisRadius[0])} + ${f(o.debrisRadius[1])} * aRand.w), mix(-13.0, 3.2, travel));
    vUv = vec2(0.5);
    vFlight = 1.0;
  } else {
    vec2 size = 2.0 * vec2(uAspect, 1.0) / GRID;
    vec2 home = (aCell * 2.0 - 1.0) * vec2(uAspect, 1.0);
    float lum = dot(frameColor(aCell), vec3(0.299, 0.587, 0.114));

    // Locks into place from the centre outwards
    float delay = length(aCell - 0.5) * 0.34 + aRand.x * 0.14;
    float e = clamp((uProgress - delay) / 0.52, 0.0, 1.0);
    e = e * e * (3.0 - 2.0 * e);
    float flight = 1.0 - e;
    // Brightness becomes depth, then sinks flush into the image plane
    float relief = 1.0 - smoothstep(0.66, 0.98, uProgress);

    float thick = min(size.x, size.y) * (1.0 + 7.0 * lum * relief);
    vec3 local = position * vec3(size * 1.002 * mix(0.62, 1.0, e), thick);
    local.z -= 0.5 * thick;
    mat3 tumble = axisAngle(axis, flight * flight * 3.6);
    p = tumble * local;
    n = tumble * n;

    float swirl = flight * 0.6;
    mat2 spin = mat2(cos(swirl), sin(swirl), -sin(swirl), cos(swirl));
    p.xy += spin * home * (1.0 + flight * 0.5);
    p.z += flight * (aRand.y - 0.5) * 5.5 + lum * relief * 0.7;

    // The whole sculpture turns to face the viewer while it travels forward
    float away = 1.0 - uDolly;
    mat3 turn = axisAngle(vec3(0.0, 1.0, 0.0), away * 0.75) * axisAngle(vec3(1.0, 0.0, 0.0), away * -0.28);
    p = turn * p;
    n = turn * n;
    p.z -= away * 9.0;

    vUv = aCell + position.xy * 1.002 / GRID;
    vFlight = max(flight, relief);
  }

  vLight = max(dot(n, normalize(vec3(0.45, 0.6, 0.7))), 0.0);
  // Fixed camera on the z axis, so projection needs no matrices. Near 0.05, far 40.
  vDepth = CAMERA_Z - p.z;
  gl_Position = vec4(p.x * CAMERA_Z / uAspect, p.y * CAMERA_Z, vDepth * 1.002503 - 0.100125, vDepth);
}`;

export const blockFragmentShader = (o: BlockOptions) => /* glsl */ `
precision highp float;
#define CAMERA_Z ${CAMERA_Z}
uniform sampler2D uFrame;
varying vec2 vUv;
varying vec2 vFace;
varying float vFront;
varying float vLight;
varying float vFlight;
varying float vDepth;
varying float vDebris;

const vec3 AMBER = vec3(1.0, 0.635, 0.4);
const vec3 EMBER = vec3(0.78, 0.36, 0.2);
const vec3 VOID = vec3(0.02);

${o.frameColor}

void main() {
  vec3 tex = frameColor(vUv);
  vec2 border = min(vFace, 1.0 - vFace);
  float rim = 1.0 - smoothstep(0.02, 0.09, min(border.x, border.y));

  // With vFlight at 0 the front face is exactly the flat image
  vec3 front = tex * mix(1.0, 1.0 + 0.9 * vLight, vFlight);
  front += (vec3(0.04, 0.033, 0.03) + AMBER * rim * 0.16) * vFlight * (0.3 + vLight);
  vec3 side = (tex * 0.7 + EMBER * 0.32) * (0.18 + vLight);
  vec3 col = mix(side, front, step(0.5, vFront));
  col = mix(col, mix(EMBER, AMBER, vLight) * (0.35 + vLight), vDebris);

  float fog = exp(-max(vDepth - CAMERA_Z, 0.0) * 0.1);
  gl_FragColor = vec4(mix(VOID, col, fog), 1.0);
}`;

/** Camera travel for a given intro progress: slow start, fast middle, soft landing. */
export const dolly = (progress: number) => {
  const t = Math.min(1, progress / 0.9);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/** Unit cube with per-face normals and uvs, 36 vertices. */
export function boxVertices() {
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const corners = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
  for (let axis = 0; axis < 3; axis++) {
    for (const sign of [1, -1]) {
      for (const [a, b] of corners) {
        const [u, v] = sign > 0 ? [a, b] : [b, a]; // keep faces counter-clockwise from outside
        const p = [0, 0, 0];
        const n = [0, 0, 0];
        p[axis] = sign / 2;
        n[axis] = sign;
        p[(axis + 1) % 3] = u - 0.5;
        p[(axis + 2) % 3] = v - 0.5;
        position.push(...p);
        normal.push(...n);
        uv.push(u, v);
      }
    }
  }
  return {
    count: 36,
    position: new Float32Array(position),
    normal: new Float32Array(normal),
    uv: new Float32Array(uv),
  };
}

/** Per-block data: grid cell, random seed, and whether it is a loose shard. */
export function blockInstances({ cols, rows, debris }: BlockOptions) {
  const tiles = cols * rows;
  const count = tiles + debris;
  const aCell = new Float32Array(count * 2);
  const aRand = new Float32Array(count * 4).map(() => Math.random());
  const aDebris = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    aCell[i * 2] = ((i % cols) + 0.5) / cols;
    aCell[i * 2 + 1] = (Math.floor(i / cols) + 0.5) / rows;
    aDebris[i] = i < tiles ? 0 : 1;
  }
  return { count, aCell, aRand, aDebris };
}
