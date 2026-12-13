import * as THREE from 'three';
import {
  blockFragmentShader,
  blockInstances,
  blockVertexShader,
  boxVertices,
  dolly,
  type BlockOptions,
} from './portraitBlocks';

const BLOCKS: BlockOptions = {
  cols: 72,
  rows: 40,
  debris: 260,
  debrisRadius: [0.7, 2.6],
  frameColor: 'vec3 frameColor(vec2 uv) { return texture2D(uFrame, uv).rgb; }',
};

/** The desktop hero frame as a field of 3D blocks. See portraitBlocks.ts for how it works. */
export class PortraitAssembly {
  readonly scene = new THREE.Scene();
  private geometry = new THREE.InstancedBufferGeometry();
  private material: THREE.ShaderMaterial;

  constructor(frame: THREE.Texture) {
    const box = boxVertices();
    const blocks = blockInstances(BLOCKS);
    const geo = this.geometry;
    geo.setAttribute('position', new THREE.BufferAttribute(box.position, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(box.normal, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(box.uv, 2));
    geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(blocks.aCell, 2));
    geo.setAttribute('aRand', new THREE.InstancedBufferAttribute(blocks.aRand, 4));
    geo.setAttribute('aDebris', new THREE.InstancedBufferAttribute(blocks.aDebris, 1));
    geo.instanceCount = blocks.count;

    this.material = new THREE.ShaderMaterial({
      vertexShader: blockVertexShader(BLOCKS),
      fragmentShader: blockFragmentShader(BLOCKS),
      uniforms: {
        uFrame: { value: frame },
        uProgress: { value: 0 },
        uDolly: { value: 0 },
        uAspect: { value: 1 },
      },
    });

    const mesh = new THREE.Mesh(geo, this.material);
    mesh.frustumCulled = false; // blocks are placed in the vertex shader
    this.scene.add(mesh);
  }

  update(progress: number, aspect: number) {
    const u = this.material.uniforms;
    u.uProgress.value = progress;
    u.uDolly.value = dolly(progress);
    u.uAspect.value = aspect;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
