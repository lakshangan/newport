'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { canUse3D } from '@/lib/gpu';
import { DESKTOP_PORTRAIT_MASK_SRC, DESKTOP_PORTRAIT_SRC } from '@/lib/heroImages';
import { NAME_GLIDE_S, onHeroReveal, setHeroReady, setHeroSettled } from '@/lib/heroReveal';
import { HeroPanels } from './HeroPanels';
import { GATHER_S, ParticlePortrait } from './ParticlePortrait';
import './transmission.css';

/** The desktop hero: the portrait gathers out of loose dots, which then part around the cursor. */
export default function ParticleHero() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let portrait: ParticlePortrait | null = null;
    let disposed = false;
    let inView = true;
    const cleanups: (() => void)[] = [];

    // Where the dots can't run, the hero is the photo they are made from
    const showPhoto = () => {
      if (disposed) return;
      portrait?.dispose();
      portrait = null;
      setStatus('failed');
      setHeroReady(true); // nothing to wait for; don't hold the preloader
    };

    const listen = () => {
      const at = (e: PointerEvent) => {
        const r = stage.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top] as const;
      };
      const onUi = (e: PointerEvent) => !!(e.target as HTMLElement).closest('a, button, .tx-bio-panel, .tx-name-panel-left');
      const move = (e: PointerEvent) => portrait?.setPointer(...at(e), !onUi(e));
      const leave = (e: PointerEvent) => portrait?.setPointer(...at(e), false);
      const press = (e: PointerEvent) => {
        if (!onUi(e)) portrait?.burst(...at(e));
      };
      const release = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') leave(e);
      };
      const events = { pointermove: move, pointerdown: press, pointerup: release, pointercancel: leave, pointerleave: leave };
      for (const [name, fn] of Object.entries(events)) stage.addEventListener(name, fn as EventListener);
      cleanups.push(() => {
        for (const [name, fn] of Object.entries(events)) stage.removeEventListener(name, fn as EventListener);
      });
    };

    const run = async () => {
      if (!canUse3D()) return showPhoto();
      let made: ParticlePortrait;
      try {
        made = await ParticlePortrait.create(canvas, {
          photo: DESKTOP_PORTRAIT_SRC,
          mask: DESKTOP_PORTRAIT_MASK_SRC,
          grid: window.devicePixelRatio > 1.4 ? 1960 : 1440,
          // Fill the stage's height, but on narrow windows let no more than the outer lettering fall off
          fit: (w, h, aspect) => {
            const width = Math.min(h * aspect, w * 1.12);
            return [(w - width) / 2, h - width / aspect, width, width / aspect];
          },
          maxDpr: 2,
          still,
          onTooSlow: showPhoto,
        });
      } catch (err) {
        console.warn('[hero] particles unavailable', err);
        return showPhoto();
      }
      if (disposed) return made.dispose();
      portrait = made;

      const sync = () => {
        if (document.hidden || !inView) portrait?.pause();
        else portrait?.play();
      };
      const ro = new ResizeObserver(() => portrait?.resize(stage.clientWidth, stage.clientHeight));
      const io = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        sync();
      });
      const lost = (e: Event) => {
        e.preventDefault();
        showPhoto();
      };
      portrait.resize(stage.clientWidth, stage.clientHeight);
      ro.observe(stage);
      io.observe(stage);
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
      setStatus('ready');
      cleanups.push(onHeroReveal(() => portrait?.assemble()));
      setHeroReady(true);
    };
    run();

    return () => {
      disposed = true;
      setHeroReady(false);
      cleanups.forEach((fn) => fn());
      portrait?.dispose();
    };
  }, []);

  // The corners arrive as the preloader's name lands on the wordmark
  useLayoutEffect(() => {
    let offReveal = () => {};
    const ctx = gsap.context(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        offReveal = onHeroReveal(() => setHeroSettled(true));
        return;
      }
      const intro = gsap
        .timeline({ paused: true, defaults: { ease: 'expo.out' }, onComplete: () => setHeroSettled(true) })
        .from('.tx-name-meta', { opacity: 0, y: 10, duration: 0.7 }, NAME_GLIDE_S - 0.1)
        .from('.tx-bio-panel', { opacity: 0, y: 28, duration: 0.9 }, NAME_GLIDE_S - 0.25)
        // "Settled" lets the page do its slow measuring: hold it until the last dots are home
        .set({}, {}, GATHER_S + 0.1);
      offReveal = onHeroReveal(() => intro.play());
    }, stageRef);
    return () => {
      offReveal();
      ctx.revert();
    };
  }, []);

  return (
    <section className="tx-root" data-status={status} aria-label="Lakshan Ganesan">
      <div ref={stageRef} className="tx-stage tx-stage--dots">
        {status === 'failed' && (
          // eslint-disable-next-line @next/next/no-img-element -- already preloaded at this exact URL
          <img src={DESKTOP_PORTRAIT_SRC} crossOrigin="anonymous" alt="" className="tx-photo" />
        )}
        <canvas ref={canvasRef} className="tx-canvas" aria-hidden="true" />
        <HeroPanels />
      </div>
    </section>
  );
}
