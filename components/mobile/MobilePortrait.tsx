'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { GATHER_S, ParticlePortrait } from '@/components/hero/ParticlePortrait';
import { canUse3D } from '@/lib/gpu';
import { MOBILE_PORTRAIT, MOBILE_PORTRAIT_MASK_SRC } from '@/lib/heroImages';
import { onHeroReveal, setHeroReady, setHeroSettled } from '@/lib/heroReveal';

/** Seconds into the gathering at which the name and buttons start to arrive. */
const ARRIVE_S = 1;

// object-position of the photo, shared by the <img> and the dots so the two line up
const FOCUS_X = 0.5;
const FOCUS_Y = 0.12;

/**
 * The mobile hero photo, drawn as dots. They gather behind the preloader's aperture, part under a
 * finger (also while it scrolls) and burst away from a tap. Where the dots can't run it is the photo.
 */
export const MobilePortrait: React.FC<{ onArrive: () => void }> = ({ onArrive }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const arriveRef = useRef(onArrive);
  arriveRef.current = onArrive;

  useEffect(() => {
    const img = imgRef.current;
    const canvas = canvasRef.current;
    // The portrait sits behind the hero's text, so touches are read from the section around both
    const section = canvas?.closest('section');
    if (!img || !canvas || !section) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let portrait: ParticlePortrait | null = null;
    let disposed = false;
    let inView = true;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const cleanups: (() => void)[] = [];

    // A slow photo must not hold back the name, buttons and navigation
    cleanups.push(
      onHeroReveal(() => {
        if (!portrait || still) arriveRef.current();
      }),
    );

    const showPhoto = () => {
      if (disposed) return;
      portrait?.dispose();
      portrait = null;
      img.style.opacity = '1';
      canvas.style.visibility = 'hidden';
      arriveRef.current();
      setHeroReady(true);
      setHeroSettled(true);
    };

    const listen = () => {
      const point = (e: TouchEvent, on: boolean) => {
        const touch = e.changedTouches[0];
        const box = canvas.getBoundingClientRect(); // moves and scales with the parallax
        const scale = canvas.clientWidth / box.width;
        const x = (touch.clientX - box.left) * scale;
        const y = (touch.clientY - box.top) * scale;
        portrait?.setPointer(x, y, on);
        return [x, y] as const;
      };
      let from = { x: 0, y: 0 };
      const start = (e: TouchEvent) => {
        const { clientX, clientY } = e.changedTouches[0];
        from = { x: clientX, y: clientY };
        point(e, true);
      };
      const move = (e: TouchEvent) => void point(e, true);
      const end = (e: TouchEvent) => {
        const at = point(e, false);
        const { clientX, clientY } = e.changedTouches[0];
        const tapped = Math.hypot(clientX - from.x, clientY - from.y) < 10;
        if (e.type === 'touchend' && tapped && !(e.target as HTMLElement).closest('a, button')) portrait?.burst(...at);
      };
      const events = { touchstart: start, touchmove: move, touchend: end, touchcancel: end };
      for (const [name, fn] of Object.entries(events)) section.addEventListener(name, fn as EventListener, { passive: true });
      cleanups.push(() => {
        for (const [name, fn] of Object.entries(events)) section.removeEventListener(name, fn as EventListener);
      });
    };

    const run = async () => {
      if (disposed) return;
      if (!img.naturalWidth || !canUse3D()) return showPhoto();
      img.style.opacity = '0'; // even if the aperture is open already, the dots come first
      let made: ParticlePortrait;
      try {
        made = await ParticlePortrait.create(canvas, {
          photo: img,
          mask: MOBILE_PORTRAIT_MASK_SRC,
          grid: 560,
          // Same crop as object-fit: cover
          fit: (w, h, aspect) => {
            const width = Math.max(w, h * aspect);
            const height = width / aspect;
            return [(w - width) * FOCUS_X, (h - height) * FOCUS_Y, width, height];
          },
          maxDpr: 3,
          thrifty: true,
          still,
          onTooSlow: showPhoto,
        });
      } catch (err) {
        console.warn('[mobile portrait] particles unavailable', err);
        return showPhoto();
      }
      if (disposed) return made.dispose();
      portrait = made;

      const sync = () => {
        if (document.hidden || !inView) portrait?.pause();
        else portrait?.play();
      };
      const ro = new ResizeObserver(() => portrait?.resize(canvas.clientWidth, canvas.clientHeight));
      const io = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        sync();
      });
      const lost = (e: Event) => {
        e.preventDefault();
        showPhoto();
      };
      portrait.resize(canvas.clientWidth, canvas.clientHeight);
      ro.observe(canvas);
      io.observe(canvas);
      document.addEventListener('visibilitychange', sync);
      canvas.addEventListener('webglcontextlost', lost);
      cleanups.push(() => {
        ro.disconnect();
        io.disconnect();
        document.removeEventListener('visibilitychange', sync);
        canvas.removeEventListener('webglcontextlost', lost);
      });
      if (!still) listen();

      sync();
      canvas.style.visibility = 'visible';
      cleanups.push(
        onHeroReveal(() => {
          if (still) return setHeroSettled(true);
          portrait?.assemble();
          timers.push(setTimeout(() => arriveRef.current(), ARRIVE_S * 1000));
          timers.push(setTimeout(() => setHeroSettled(true), GATHER_S * 1000));
        }),
      );
      setHeroReady(true);
    };

    if (img.complete) run();
    else {
      img.addEventListener('load', run, { once: true });
      img.addEventListener('error', run, { once: true });
    }

    return () => {
      disposed = true;
      img.removeEventListener('load', run);
      img.removeEventListener('error', run);
      timers.forEach(clearTimeout);
      cleanups.forEach((fn) => fn());
      portrait?.dispose();
      setHeroReady(false);
    };
  }, []);

  return (
    <>
      <Image
        ref={imgRef}
        {...MOBILE_PORTRAIT}
        alt={MOBILE_PORTRAIT.alt}
        priority
        className="object-cover object-[50%_12%] filter contrast-[1.04] brightness-100"
      />
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 w-full h-full" style={{ visibility: 'hidden' }} />
    </>
  );
};
