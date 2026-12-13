'use client';

import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { claimHeroReveal, onHeroReady, startHeroReveal } from '@/lib/heroReveal';
import { attribute, createProgram } from '@/lib/miniGl';

const TARGET_TEXT = 'LAKSHAN';
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&';
const SUBTITLE = 'DATA LOADED.';

const HERO_WAIT_MS = 2500; // longest we hold for the hero portrait
const TIMING = {
  full: { letterMs: 160, holdMs: 800, apertureS: 1.5 },
  compact: { letterMs: 95, holdMs: 400, apertureS: 1.25 },
};

// WebGL Sobel Edge Dissolve Shader
const coverVertexShader = `
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = position * 0.5 + 0.5;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const coverFragmentShader = `
  precision highp float;
  uniform vec2 uResolution;
  uniform float uDissolve;
  uniform vec2 uCenter;
  uniform float uTime;
  uniform float uEdgeIntensity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    float frequency = 1.0;
    
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p * frequency);
      amplitude *= 0.5;
      frequency *= 2.0;
    }
    
    return value;
  }

  void main() {
    vec2 centeredUv = vUv - uCenter;
    float aspect = uResolution.x / uResolution.y;
    centeredUv.x *= aspect;
    float dist = length(centeredUv);
    
    float angle = atan(centeredUv.y, centeredUv.x);
    
    float noiseScale = 6.0;
    vec2 pixelatedUv = floor(vUv * uResolution / noiseScale) * noiseScale / uResolution;
    float blockNoise = fbm(pixelatedUv * 10.0 + vec2(uTime * 0.2)) * 0.12;
    
    float angularNoise = fbm(vec2(angle * 4.0, uTime * 0.3)) * 0.10;
    
    float totalNoise = blockNoise + angularNoise;
    float noisyDist = dist + totalNoise;
    
    float maxDist = length(vec2(aspect * 0.5, 0.5)) * 1.25;
    float normalizedDist = noisyDist / maxDist;
    
    float dissolveThreshold = uDissolve * 1.4; 
    
    // When uDissolve == 0.0 (Preloader loading phase), dissolveMask = 1.0 (100% solid cover).
    // As uDissolve expands:
    //   inside circle (normalizedDist < dissolveThreshold): dissolveMask = 0.0 (transparent / revealed hero)
    //   outside circle (normalizedDist > dissolveThreshold): dissolveMask = 1.0 (solid dark cover)
    float dissolveMask = uDissolve <= 0.001 
      ? 1.0 
      : smoothstep(dissolveThreshold - 0.05, dissolveThreshold + 0.02, normalizedDist);
    
    // Sobel edge glow effect at the dissolve boundary
    float edgeWidth = 0.08;
    float edgeZone = smoothstep(dissolveThreshold - edgeWidth, dissolveThreshold, normalizedDist) * 
                     smoothstep(dissolveThreshold + edgeWidth, dissolveThreshold, normalizedDist);
    
    vec3 edgeColor = vec3(0.85, 0.42, 0.22); // #C75B32 Warm orange glow accent
    float sparkle = hash(floor(vUv * uResolution / 4.0) + floor(uTime * 15.0)) * edgeZone;
    
    vec3 baseColor = vec3(0.02, 0.02, 0.02); // Solid dark #050505
    vec3 finalColor = baseColor;
    finalColor += edgeColor * edgeZone * uEdgeIntensity * 1.3;
    finalColor += vec3(1.0, 0.72, 0.5) * sparkle * 1.6 * (1.0 - uDissolve * 0.5);
    
    // Scale bright values down together so the ring stays amber instead of clipping to yellow-white
    finalColor /= max(1.0, max(finalColor.r, max(finalColor.g, finalColor.b)));
    
    // Alpha is dissolveMask: 1.0 = dark cover visible, 0.0 = revealed hero section
    float alpha = dissolveMask;

    gl_FragColor = vec4(finalColor * alpha, alpha); // premultiplied for the page compositor
  }
`;

/** The dark cover with the expanding hole. Draws only when asked to; null if WebGL is missing. */
function createAperture(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, depth: false });
  if (!gl) return null;
  let program: WebGLProgram;
  try {
    program = createProgram(gl, coverVertexShader, coverFragmentShader);
  } catch (err) {
    console.warn('[preloader]', err);
    return null;
  }
  gl.useProgram(program);
  const { buffer } = attribute(gl, program, 'position', new Float32Array([-1, -1, 3, -1, -1, 3]), 2);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const uResolution = uniform('uResolution');
  const uDissolve = uniform('uDissolve');
  const uTime = uniform('uTime');
  const uEdgeIntensity = uniform('uEdgeIntensity');
  gl.uniform2f(uniform('uCenter'), 0.5, 0.5);

  return {
    draw(dissolve: number, time: number) {
      // One canvas pixel per CSS pixel: the edge is made of 4-6px blocks, so more adds nothing
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uResolution, w, h);
      gl.uniform1f(uDissolve, dissolve);
      gl.uniform1f(uTime, time);
      gl.uniform1f(uEdgeIntensity, 1 + dissolve * 2.5);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

/** compact: the quicker version for phones. */
export const Preloader: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timing = useRef(compact ? TIMING.compact : TIMING.full).current;
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Layout effect: must claim the reveal before the hero's own effects look for it
  useLayoutEffect(() => claimHeroReveal(), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !canvasRef.current) return;
    const letters = Array.from(root.querySelectorAll<HTMLElement>('[data-preloader-letter]'));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const aperture = reduced ? null : createAperture(canvasRef.current);
    let frameId = 0;
    let done = false;
    let opened = false;
    let offReady = () => {};
    let exit: gsap.core.Timeline | null = null;
    const timers: ReturnType<typeof setTimeout>[] = [];

    const setScrollLock = (locked: boolean) => {
      document.documentElement.style.overflow = locked ? 'hidden' : '';
      document.body.style.overflow = locked ? 'hidden' : '';
    };

    const finish = () => {
      if (done) return;
      done = true;
      setScrollLock(false);
      startHeroReveal();
      setIsFinished(true);
      window.dispatchEvent(new CustomEvent('portfolio-loaded'));
    };

    // Open the aperture: the camera pushes through the word and into the hero's 3D space
    const play = () => {
      if (done) return;
      startHeroReveal();
      exit = gsap.timeline({ onComplete: finish });
      if (!aperture) {
        exit.to(root, { opacity: 0, duration: 0.5, ease: 'none' });
        return;
      }
      const hole = { value: 0 };
      const titleEl = root.querySelector<HTMLElement>('[data-preloader-title]');
      const subtitleEl = root.querySelector<HTMLElement>('[data-preloader-subtitle]');
      aperture.draw(0, 0);
      root.style.backgroundColor = 'transparent'; // the shader cover takes over from here
      exit.to(
        hole,
        {
          value: 1,
          duration: timing.apertureS,
          ease: 'power1.in',
          onUpdate: () => aperture.draw(hole.value, exit?.time() ?? 0),
        },
        0
      );

      if (compact && titleEl) {
        // Mobile vibe: expand the logo into the hero aperture, then glide it into the navbar wordmark
        const targetLogo = document.querySelector<HTMLElement>('[data-mob-nav-logo]');
        const headerRect = targetLogo?.closest('header')?.getBoundingClientRect();
        const fromRect = titleEl.getBoundingClientRect();
        const toRect = targetLogo?.getBoundingClientRect();
        const targetX = toRect && toRect.width > 0 ? toRect.left + toRect.width / 2 : 52;
        const targetY =
          headerRect && headerRect.height > 0
            ? headerRect.top + headerRect.height / 2
            : toRect && toRect.height > 0
            ? toRect.top + toRect.height / 2
            : 36;
        const dx = targetX - (fromRect.left + fromRect.width / 2);
        const dy = targetY - (fromRect.top + fromRect.height / 2);
        const targetScale = toRect && fromRect.height > 0 ? Math.max(0.24, Math.min(0.4, (toRect.height * 0.55) / fromRect.height)) : 0.28;

        gsap.set(titleEl, { willChange: 'transform, opacity' });
        exit
          .to(subtitleEl, { opacity: 0, y: 8, duration: 0.25, ease: 'power2.in' }, 0)
          .to(titleEl, { scale: 1.08, duration: 0.16, ease: 'power2.out' }, 0)
          .to(
            titleEl,
            {
              x: dx,
              y: dy,
              scale: targetScale,
              duration: 0.78,
              ease: 'power3.inOut',
            },
            0.14
          )
          .to(titleEl, { opacity: 0, duration: 0.22, ease: 'power1.out' }, 0.78);
      } else {
        const middle = (TARGET_TEXT.length - 1) / 2;
        const spread = 46;
        gsap.set(letters, { willChange: 'transform, opacity' });
        exit
          .to(subtitleEl, { opacity: 0, z: -300, duration: 0.4, ease: 'power2.in' }, 0)
          .to(
            letters,
            {
              z: 760,
              x: (i: number) => (i - middle) * spread,
              y: (i: number) => (i % 2 ? 34 : -34),
              rotationY: (i: number) => (i - middle) * -16,
              rotationX: (i: number) => (i % 2 ? -22 : 22),
              duration: 0.95,
              ease: 'power2.in',
              stagger: { each: 0.035, from: 'center' },
            },
            0
          )
          .to(letters, { opacity: 0, duration: 0.25, ease: 'none', stagger: { each: 0.035, from: 'center' } }, 0.68);
      }
    };

    const open = () => {
      if (opened || done) return;
      opened = true;
      // Let the page do its heavy layout work while the cover is still shut, then start clean
      window.dispatchEvent(new CustomEvent('portfolio-prepare'));
      frameId = requestAnimationFrame(() => {
        frameId = requestAnimationFrame(play);
      });
    };

    window.scrollTo(0, 0);
    setScrollLock(true);

    // Never trap the visitor: covers background tabs, where animation frames stop
    timers.push(setTimeout(finish, 7500));

    const startTime = Date.now();
    const scrambleInterval = 40; // ms between character scramble ticks
    const initialScrambleDuration = 250; // ms initial delay before first character locks
    let lastScrambleTime = 0;

    const updateAnimation = () => {
      const now = Date.now();
      const elapsed = now - startTime - initialScrambleDuration;
      const decoded =
        elapsed > 0 ? Math.min(TARGET_TEXT.length, Math.floor(elapsed / timing.letterMs) + 1) : 0;
      const complete = decoded === TARGET_TEXT.length;

      if (complete || now - lastScrambleTime > scrambleInterval) {
        lastScrambleTime = now;
        // Straight to the DOM: no React render per tick while the page is hydrating
        letters.forEach((el, i) => {
          el.textContent = i < decoded ? TARGET_TEXT[i] : CHARS[Math.floor(Math.random() * CHARS.length)];
        });
      }
      if (!complete) {
        frameId = requestAnimationFrame(updateAnimation);
        return;
      }
      setShowSubtitle(true);
      timers.push(
        setTimeout(() => {
          offReady = onHeroReady(open);
          timers.push(setTimeout(open, HERO_WAIT_MS));
        }, timing.holdMs)
      );
    };
    frameId = requestAnimationFrame(updateAnimation);

    return () => {
      done = true;
      cancelAnimationFrame(frameId);
      timers.forEach(clearTimeout);
      offReady();
      exit?.kill();
      aperture?.dispose();
      setScrollLock(false);
    };
    // Runs once per page load; `compact` is only read at the start
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isFinished) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[99999] text-white flex flex-col items-center justify-center overflow-hidden select-none touch-none"
      style={{ backgroundColor: '#050505' }}
    >
      {/* WebGL cover with the expanding Sobel-edge aperture */}
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 z-0 w-full h-full pointer-events-none" />

      {/* Center stage: each letter is its own 3D layer so the camera can fly between them */}
      <div
        className="relative z-10 flex flex-col items-center justify-center text-center px-4"
        style={{ perspective: '900px', transformStyle: 'preserve-3d' }}
      >
        <h1
          aria-label={TARGET_TEXT}
          data-preloader-title
          className="font-mono font-bold tracking-widest uppercase text-white select-none"
          style={{
            fontSize: 'clamp(3rem, 8vw, 6rem)',
            lineHeight: 1.1,
            transformStyle: 'preserve-3d',
          }}
        >
          {Array.from(TARGET_TEXT, (char, i) => (
            <span key={i} aria-hidden="true" data-preloader-letter className="inline-block">
              {char}
            </span>
          ))}
        </h1>

        {/* Subtitle: DATA LOADED. */}
        <div data-preloader-subtitle>
          <div
            className={`mt-4 sm:mt-6 transition-all duration-500 ease-out transform ${
              showSubtitle ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
            }`}
          >
            <p className="font-sans font-medium text-xs sm:text-sm tracking-[0.25em] text-[#C75B32] uppercase">
              {SUBTITLE}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Preloader;
