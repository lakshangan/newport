import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* Smooth, rounded solids for the logos in FloatingAiLogosScene. Everything faces +z. */

function build(positions: number[], index: number[]) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}

/** Joins a stack of closed rings, `sides` vertices each, into triangles. */
function stitch(rings: number, sides: number) {
  const index: number[] = [];
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < sides; j++) {
      const next = (j + 1) % sides;
      const a = i * sides + j;
      const b = i * sides + next;
      const c = a + sides;
      const d = b + sides;
      index.push(a, b, c, b, d, c);
    }
  }
  return index;
}

/** A round-ended tube along a flat line. `radius` and `lift` (z offset) take the position along it, 0 to 1. */
function tube(line: THREE.Vector2[], radius: (u: number) => number, depth = 1, sides = 24, lift = (_u: number) => 0) {
  const lengths = [0];
  for (let i = 1; i < line.length; i++) lengths.push(lengths[i - 1] + line[i].distanceTo(line[i - 1]));
  const total = lengths[lengths.length - 1];
  const at = (s: number) => {
    let i = 1;
    while (i < line.length - 1 && lengths[i] < s) i++;
    return line[i - 1].clone().lerp(line[i], (s - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1));
  };

  // [distance along the line, radius], closing to a point through a quarter circle at both ends
  const stations: [number, number][] = [];
  const cap = 8;
  for (let k = 0; k <= cap; k++) {
    const a = (k / cap) * (Math.PI / 2);
    stations.push([radius(0) * (1 - Math.cos(a)), radius(0) * Math.sin(a)]);
  }
  const [from, to] = [radius(0), total - radius(1)];
  for (let k = 1; k < 72; k++) {
    const s = from + ((to - from) * k) / 72;
    stations.push([s, radius(s / total)]);
  }
  for (let k = cap; k >= 0; k--) {
    const a = (k / cap) * (Math.PI / 2);
    stations.push([total - radius(1) * (1 - Math.cos(a)), radius(1) * Math.sin(a)]);
  }

  const positions: number[] = [];
  const step = total / 60;
  for (const [s, r] of stations) {
    const p = at(s);
    const t = at(Math.min(total, s + step)).sub(at(Math.max(0, s - step))).normalize();
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const side = Math.cos(a) * r;
      positions.push(p.x - t.y * side, p.y + t.x * side, Math.sin(a) * r * depth + lift(s / total));
    }
  }
  return build(positions, stitch(stations.length, sides));
}

/** Paints a geometry with a gradient. `at` gives each vertex's place along the stops, 0 to 1. */
function paint(geo: THREE.BufferGeometry, stops: string[], at: (x: number, y: number, i: number) => number) {
  const colors = stops.map((stop) => new THREE.Color(stop));
  const pos = geo.attributes.position;
  const out = new Float32Array(pos.count * 3);
  const mixed = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp(at(pos.getX(i), pos.getY(i), i), 0, 0.9999) * (colors.length - 1);
    mixed.lerpColors(colors[Math.floor(t)], colors[Math.floor(t) + 1], t % 1).toArray(out, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return geo;
}

/** Centers an extruded geometry on Z = 0 and strips UVs so it merges cleanly. */
function finalizeExtrude(geo: THREE.ExtrudeGeometry) {
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/** Angle (degrees), length and half-width of each ray, measured from the official Claude sunburst. */
const CLAUDE_RAYS = [
  [-16, 1.02, 0.056], [-40, 1.03, 0.056], [-59, 0.99, 0.062], [-89, 1.0, 0.058],
  [-118, 0.99, 0.058], [-144, 0.95, 0.062], [-179, 1.0, 0.056], [-215, 1.02, 0.066],
  [-246, 1.08, 0.072], [-283, 0.98, 0.066], [-316, 1.02, 0.074], [-353, 1.0, 0.066],
];

/** Crisp, beveled 12-ray machined sunburst (replaces rounded sausage tubes). */
export function claudeGeometry(size = 0.62) {
  const rays = CLAUDE_RAYS.map(([degrees, length, halfW]) => {
    const a = THREE.MathUtils.degToRad(degrees);
    const len = length * size;
    const w0 = halfW * size * 0.85;
    const w1 = halfW * size * 1.18;

    const shape = new THREE.Shape();
    shape.moveTo(0, -w0);
    shape.lineTo(len - w1 * 0.4, -w1);
    shape.absarc(len - w1 * 0.4, 0, w1, -Math.PI / 2, Math.PI / 2, false);
    shape.lineTo(0, w0);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14 * size,
      bevelEnabled: true,
      bevelThickness: 0.048 * size,
      bevelSize: 0.022 * size,
      bevelSegments: 4,
      curveSegments: 16,
    });
    geo.translate(0, 0, -0.07 * size);
    geo.rotateZ(a);
    geo.deleteAttribute('uv');
    return geo;
  });

  const hubShape = new THREE.Shape();
  hubShape.absarc(0, 0, size * 0.24, 0, Math.PI * 2, false);
  const hub = new THREE.ExtrudeGeometry(hubShape, {
    depth: 0.18 * size,
    bevelEnabled: true,
    bevelThickness: 0.055 * size,
    bevelSize: 0.025 * size,
    bevelSegments: 4,
    curveSegments: 32,
  });
  hub.translate(0, 0, -0.09 * size);
  hub.deleteAttribute('uv');

  const merged = mergeGeometries([...rays, hub]);
  merged.computeVertexNormals();
  return merged;
}

/** The six strands of the OpenAI mark, as centre lines on a 24 unit grid (Tabler Icons). */
const OPENAI_STRANDS =
  'M11.217 19.384a3.501 3.501 0 0 0 6.783 -1.217v-5.167l-6 -3.35M5.214 15.014a3.501 3.501 0 0 0 4.446 5.266l4.34 -2.534v-6.946M6 7.63c-1.391 -.236 -2.787 .395 -3.534 1.689a3.474 3.474 0 0 0 1.271 4.745l4.263 2.514l6 -3.348M12.783 4.616a3.501 3.501 0 0 0 -6.783 1.217v5.067l6 3.45M18.786 8.986a3.501 3.501 0 0 0 -4.446 -5.266l-4.34 2.534v6.946M18 16.302c1.391 .236 2.787 -.395 3.534 -1.689a3.474 3.474 0 0 0 -1.271 -4.745l-4.308 -2.514l-5.955 3.42';

export function openaiGeometry(size = 0.6) {
  const k = size / 10;
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${OPENAI_STRANDS}"/></svg>`);
  const strands = paths
    .flatMap((path) => path.subPaths)
    .map((strand) => {
      let line = strand.getSpacedPoints(90).map((p) => new THREE.Vector2((p.x - 12) * k, (12 - p.y) * k));
      // Ease the corners so the tube bends instead of folding
      for (let pass = 0; pass < 5; pass++) {
        line = line.map((p, i) =>
          i === 0 || i === line.length - 1 ? p : p.clone().multiplyScalar(2).add(line[i - 1]).add(line[i + 1]).divideScalar(4)
        );
      }
      // Both ends dive under the strand they meet, which is what makes the mark look woven
      const dive = (u: number) => -1.25 * k * THREE.MathUtils.smoothstep(Math.abs(u - 0.5), 0.36, 0.5);
      return tube(line, () => 0.8 * k, 1.1, 28, dive);
    });
  return mergeGeometries(strands);
}

/** Crisp beveled Gemini 4-point sparkle diamond with smooth faceted edges that catch rim light. */
export function geminiGeometry(size = 0.66) {
  const shape = new THREE.Shape();
  const outer = size * 0.96;
  const waist = size * 0.14;

  shape.moveTo(0, outer);
  shape.quadraticCurveTo(waist, waist, outer, 0);
  shape.quadraticCurveTo(waist, -waist, 0, -outer);
  shape.quadraticCurveTo(-waist, -waist, -outer, 0);
  shape.quadraticCurveTo(-waist, waist, 0, outer);
  shape.closePath();

  const geo = finalizeExtrude(
    new THREE.ExtrudeGeometry(shape, {
      depth: size * 0.16,
      bevelEnabled: true,
      bevelThickness: size * 0.14,
      bevelSize: size * 0.045,
      bevelSegments: 5,
      curveSegments: 48,
    })
  );

  return paint(
    geo,
    ['#1D6BFF', '#4F7EFF', '#9665F7', '#E65C9C'],
    (x, y) => 0.5 + (x * 0.7 + y * 0.7) / (outer * 1.65)
  );
}

/** Sculpted architectural levitating arch ribbon (replaces the floppy rainbow noodle). */
export function antigravityGeometry(size = 0.58) {
  const shape = new THREE.Shape();
  // Outer parabolic delta silhouette
  shape.moveTo(-size * 0.86, -size * 0.68);
  shape.bezierCurveTo(-size * 0.52, size * 0.85, size * 0.52, size * 0.85, size * 0.86, -size * 0.68);
  shape.quadraticCurveTo(size * 0.72, -size * 0.76, size * 0.56, -size * 0.64);
  // Inner concave arch cutout
  shape.bezierCurveTo(size * 0.28, size * 0.42, -size * 0.28, size * 0.42, -size * 0.56, -size * 0.64);
  shape.quadraticCurveTo(-size * 0.72, -size * 0.76, -size * 0.86, -size * 0.68);
  shape.closePath();

  const geo = finalizeExtrude(
    new THREE.ExtrudeGeometry(shape, {
      depth: size * 0.16,
      bevelEnabled: true,
      bevelThickness: size * 0.068,
      bevelSize: size * 0.03,
      bevelSegments: 5,
      curveSegments: 40,
    })
  );

  return paint(
    geo,
    ['#2A6BFF', '#22B8CF', '#20C997', '#FCC419', '#FF7A1A', '#A855F7'],
    (x, y) => 0.5 + (x / (size * 1.85)) * 0.75 + (y / (size * 2.2)) * 0.25
  );
}
