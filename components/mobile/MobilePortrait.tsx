'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { MOBILE_PORTRAIT } from '@/lib/heroImages';
import { animate, useReducedMotion, type MotionValue } from 'framer-motion';
import {
  blockFragmentShader,
  blockInstances,
  blockVertexShader,
  boxVertices,
  dolly,
  type BlockOptions,
} from '@/components/hero/portraitBlocks';
import { attribute, createProgram } from '@/lib/miniGl';
import { onHeroReveal, setHeroReady, setHeroSettled } from '@/lib/heroReveal';

const INTRO_S = 2.3;
/** Intro progress at which the name and buttons start to arrive. */
const ARRIVE_AT = 0.6;
/** How far the portrait comes apart by the time it has scrolled away (1 = whole). */
const SCROLLED_PROGRESS = 0.5;

// object-position of the photo, shared by the <img> and the shader so the two line up
const FOCUS_X = 0.5;
const FOCUS_Y = 0.12;

const BLOCKS: BlockOptions = {
  cols: 30,
  rows: 54,
  debris: 110,
  debrisRadius: [0.25, 1.3],
  // Same crop as object-fit: cover, same look as the photo's contrast(1.04) filter
  frameColor: `
uniform vec4 uCrop;
vec3 frameColor(vec2 uv) {
  return clamp((texture2D(uFrame, uCrop.xy + uv * uCrop.zw).rgb - 0.5) * 1.04 + 0.5, 0.0, 1.0);
}`,
};

function createRenderer(canvas: HTMLCanvasElement, img: HTMLImageElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) throw new Error('WebGL2 unavailable');
  const program = createProgram(
    gl,
    `precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
${blockVertexShader(BLOCKS)}`,
    blockFragmentShader(BLOCKS),
  );
  gl.useProgram(program);

  const box = boxVertices();
  const blocks = blockInstances(BLOCKS);
  const buffers = [
    attribute(gl, program, 'position', box.position, 3),
    attribute(gl, program, 'normal', box.normal, 3),
    attribute(gl, program, 'uv', box.uv, 2),
  ];
  for (const [name, data, size] of [
    ['aCell', blocks.aCell, 2],
    ['aRand', blocks.aRand, 4],
    ['aDebris', blocks.aDebris, 1],
  ] as const) {
    const instanced = attribute(gl, program, name, data, size);
    gl.vertexAttribDivisor(instanced.location, 1);
    buffers.push(instanced);
  }

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uProgress = uniform('uProgress');
  const uDolly = uniform('uDolly');
  const uAspect = uniform('uAspect');
  const uCrop = uniform('uCrop');

  return {
    resize() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const view = w / h;
      const photo = img.naturalWidth / img.naturalHeight;
      const cropW = Math.min(1, view / photo);
      const cropH = Math.min(1, photo / view);
      gl.uniform1f(uAspect, view);
      gl.uniform4f(uCrop, (1 - cropW) * FOCUS_X, (1 - cropH) * (1 - FOCUS_Y), cropW, cropH);
    },
    draw(progress: number) {
      gl.uniform1f(uProgress, progress);
      gl.uniform1f(uDolly, dolly(progress));
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, box.count, blocks.count);
    },
    dispose() {
      buffers.forEach(({ buffer }) => gl.deleteBuffer(buffer));
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}

/**
 * The mobile hero photo. It flies in as 3D blocks behind the preloader's aperture, and comes apart
 * again as you scroll past. At rest the real <img> is shown and nothing is drawn, so it costs no
 * battery. Without WebGL2, or with reduced motion, it is simply the photo.
 */
export const MobilePortrait: React.FC<{ scrollY: MotionValue<number>; onArrive: () => void }> = ({
  scrollY,
  onArrive,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const arriveRef = useRef(onArrive);
  arriveRef.current = onArrive;

  useEffect(() => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    let renderer: ReturnType<typeof createRenderer> | null = null;
    let progress = 0;
    let landed = false;
    let frame = 0;
    let disposed = false;
    let revealed = false;
    const cleanups: (() => void)[] = [];

    // A slow photo must not hold back the name, buttons and navigation
    const offEarly = onHeroReveal(() => {
      revealed = true;
      if (!renderer) arriveRef.current();
    });
    cleanups.push(offEarly);

    const show = (p: number) => {
      progress = p;
      const whole = p >= 1;
      renderer?.draw(p);
      img.style.opacity = whole ? '1' : '0';
      canvas.style.visibility = whole ? 'hidden' : 'visible';
    };

    const land = () => {
      if (landed) return;
      landed = true;
      arriveRef.current();
      setHeroSettled(true);
    };

    const giveUp = () => {
      renderer = null;
      img.style.opacity = '1';
      canvas.style.visibility = 'hidden';
    };

    const start = () => {
      if (disposed) return;
      if (!reduced && img.naturalWidth) {
        try {
          renderer = createRenderer(canvas, img);
        } catch (err) {
          console.warn('[mobile portrait]', err);
        }
      }
      if (!renderer) {
        giveUp();
        setHeroReady(true);
        cleanups.push(onHeroReveal(land));
        return;
      }

      renderer.resize();
      // Arrived after the aperture opened: the moment has passed, so just show the photo
      if (revealed) land();
      show(landed ? 1 : 0);
      setHeroReady(true);

      const ro = new ResizeObserver(() => {
        renderer?.resize();
        if (progress < 1) renderer?.draw(progress);
      });
      ro.observe(canvas);
      cleanups.push(() => ro.disconnect());

      const onLost = () => {
        giveUp();
        land();
      };
      canvas.addEventListener('webglcontextlost', onLost);
      cleanups.push(() => canvas.removeEventListener('webglcontextlost', onLost));

      let intro: ReturnType<typeof animate> | null = null;
      cleanups.push(() => intro?.stop());
      cleanups.push(
        onHeroReveal(() => {
          if (landed) return;
          let arrived = false;
          intro = animate(0, 1, {
            duration: INTRO_S,
            ease: 'linear',
            onUpdate: (p) => {
              if (landed || !renderer) return;
              show(p);
              if (p > ARRIVE_AT && !arrived) {
                arrived = true;
                arriveRef.current();
              }
            },
            onComplete: land,
          });
        }),
      );

      // Scrolling away takes the portrait apart; scrolling back rebuilds it
      const onScroll = () => {
        frame = 0;
        if (!renderer) return;
        const y = scrollY.get();
        if (!landed) {
          if (y < 8) return;
          intro?.stop();
          land();
        }
        const away = Math.min(1, Math.max(0, (y - 12) / (canvas.clientHeight * 0.8)));
        const p = 1 - away * (1 - SCROLLED_PROGRESS);
        if (p !== progress) show(p);
      };
      cleanups.push(
        scrollY.on('change', () => {
          if (!frame) frame = requestAnimationFrame(onScroll);
        }),
      );
    };

    if (img.complete) start();
    else {
      img.addEventListener('load', start, { once: true });
      img.addEventListener('error', start, { once: true });
    }

    return () => {
      disposed = true;
      img.removeEventListener('load', start);
      img.removeEventListener('error', start);
      cancelAnimationFrame(frame);
      cleanups.forEach((fn) => fn());
      renderer?.dispose();
      setHeroReady(false);
    };
  }, [reduced, scrollY]);

  return (
    <>
      <Image
        ref={imgRef}
        {...MOBILE_PORTRAIT}
        priority
        className="object-cover object-[50%_12%] filter contrast-[1.04] brightness-100"
      />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full" style={{ visibility: 'hidden' }} />
    </>
  );
};
