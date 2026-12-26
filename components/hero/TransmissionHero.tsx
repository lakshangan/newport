'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { HeroPanels } from './HeroPanels';
import { GLYPH_SETS, TransmissionEngine, type GlyphSet } from './TransmissionEngine';
import { canUse3D } from '@/lib/gpu';
import { DESKTOP_PORTRAIT_SRC } from '@/lib/heroImages';
import { NAME_GLIDE_S, onHeroReveal, setHeroReady, setHeroSettled } from '@/lib/heroReveal';
import './transmission.css';

gsap.registerPlugin(ScrollTrigger);

const MONO = '"IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace';
const SETS = Object.keys(GLYPH_SETS) as GlyphSet[];

/** Seconds into the intro at which the preloader's name lands on the wordmark. */
const NAME_LANDS = NAME_GLIDE_S;

const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export default function TransmissionHero() {
  const trackRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<TransmissionEngine | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const progressRef = useRef(0);
  const reduced = usePrefersReducedMotion();

  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [glyphs, setGlyphs] = useState<GlyphSet>('ascii');

  /* ------------------------------------------------------------ engine */
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    let disposed = false;
    let engine: TransmissionEngine | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let inView = true;
    let warm = false; // shaders compiled
    let portrait = false; // photo loaded
    const onVis = () => {
      if (document.hidden || !inView) engine?.pause();
      else if (warm) engine?.play();
    };
    const checkReady = () => {
      if (!disposed && warm && portrait) setHeroReady(true);
    };

    // Where the 3D can't run, the hero is the photo it is made from
    const showPhoto = () => {
      engine?.dispose();
      engine = null;
      engineRef.current = null;
      setStatus('failed');
      setHeroReady(true); // nothing to wait for; don't hold the preloader
    };

    const fontCheck =
      typeof document !== 'undefined' && document.fonts
        ? document.fonts.load(`500 50px ${MONO}`)
        : Promise.resolve();

    Promise.race([fontCheck, new Promise((r) => setTimeout(r, 2000))]).then(() => {
      if (disposed) return;
      if (!canUse3D()) return showPhoto();
      try {
        engine = new TransmissionEngine(canvas, {
          font: MONO,
          onPortrait: () => {
            portrait = true;
            checkReady();
          },
          onTooSlow: showPhoto,
        });
      } catch (err) {
        console.warn('[transmission] WebGL unavailable', err);
        return showPhoto();
      }
      engineRef.current = engine;
      engine.resize(stage.clientWidth, stage.clientHeight);
      ro = new ResizeObserver(() => engine?.resize(stage.clientWidth, stage.clientHeight));
      ro.observe(stage);
      io = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        onVis();
      });
      if (trackRef.current) io.observe(trackRef.current);
      document.addEventListener('visibilitychange', onVis);
      canvas.addEventListener('webglcontextlost', onLost);
      setStatus('ready');
      const start = () => {
        if (disposed || !engine) return;
        warm = true;
        onVis();
        checkReady();
      };
      engine.warmUp().then(start, start);
    });

    const onLost = (e: Event) => {
      e.preventDefault();
      showPhoto();
    };

    return () => {
      disposed = true;
      setHeroReady(false);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      engine?.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setStatic(reduced);
  }, [reduced, status]);

  useEffect(() => {
    engineRef.current?.setGlyphs(glyphs);
  }, [glyphs, status]);

  /* ---------------------------------------------- pointer: lens, drag, pulse */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || status !== 'ready') return;
    const local = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const isUi = (e: PointerEvent) => !!(e.target as HTMLElement).closest('button, a');
    let down: { x: number; y: number; moved: number } | null = null;

    const move = (e: PointerEvent) => {
      const p = local(e);
      const eng = engineRef.current;
      if (!eng) return;
      if (down) {
        const dx = p.x - down.x;
        down.moved += Math.abs(dx) + Math.abs(p.y - down.y);
        down.x = p.x;
        down.y = p.y;
        eng.nudgeYaw(dx * 0.008);
      }
      const active = e.pointerType === 'mouse' ? !isUi(e) : !!down;
      eng.setPointer(p.x, p.y, active);
    };

    const press = (e: PointerEvent) => {
      if (isUi(e)) return;
      const p = local(e);
      down = { x: p.x, y: p.y, moved: 0 };
      engineRef.current?.setPointer(p.x, p.y, true);
    };

    const release = (e: PointerEvent) => {
      if (!down) return;
      const p = local(e);
      if (down.moved < 8) engineRef.current?.pulseAt(p.x, p.y);
      down = null;
      if (e.pointerType !== 'mouse') engineRef.current?.setPointer(p.x, p.y, false);
    };

    const leave = (e: PointerEvent) => {
      down = null;
      const p = local(e);
      engineRef.current?.setPointer(p.x, p.y, false);
    };

    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerdown', press);
    window.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', leave);
    stage.addEventListener('pointerleave', leave);
    return () => {
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', release);
      stage.removeEventListener('pointercancel', leave);
      stage.removeEventListener('pointerleave', leave);
    };
  }, [status]);

  /* ------------------------------------------------------ smooth scroll */
  useEffect(() => {
    if (reduced) return;
    if (typeof window !== 'undefined' && (window as any).__lenis) {
      lenisRef.current = (window as any).__lenis;
      return;
    }
    const lenis = new Lenis({ lerp: 0.085 });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  /* ------------------------------------------------ intro + scroll story */
  useLayoutEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let offReveal = () => {};

    const ctx = gsap.context(() => {
      let intro: gsap.core.Timeline | null = null;
      if (!reduced) {
        // The portrait settles back while the name flies over it; the rest arrives as the name lands
        intro = gsap
          .timeline({ paused: true, defaults: { ease: 'expo.out' }, onComplete: () => setHeroSettled(true) })
          .fromTo(
            '.tx-canvas, .tx-photo',
            { scale: 1.07 },
            { scale: 1, duration: NAME_LANDS + 0.4, ease: 'power3.out', clearProps: 'transform' },
            0,
          )
          .from('.tx-name-meta', { opacity: 0, y: 10, duration: 0.7 }, NAME_LANDS - 0.1)
          .from('.tx-bio-panel', { opacity: 0, y: 28, duration: 0.9 }, NAME_LANDS - 0.25)
          .from('.tx-dock, .tx-hint', { opacity: 0, duration: 0.7 }, NAME_LANDS);
        offReveal = onHeroReveal(() => intro?.play());
      } else {
        offReveal = onHeroReveal(() => setHeroSettled(true));
      }

      const story = { p: 0 };
      const apply = (p: number) => {
        progressRef.current = p;
        // Scrolling on before the intro lands: finish it so the two never fight over the panels
        if (p > 0.04 && intro && intro.progress() < 1) intro.progress(1);
        const mobile = window.innerWidth < 700;
        const res = smooth(0, 0.34, p);
        engineRef.current?.setState({
          cell: (mobile ? 13 : 15) - res * (mobile ? 4 : 5),
          bloom: 0.3 + 0.7 * smooth(0.12, 0.58, p),
          pitch: 0.28 + 0.9 * smooth(0.3, 0.72, p),
          decode: smooth(0.66, 0.93, p),
        });
      };

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      tl.to(story, { p: 1, duration: 1, onUpdate: () => apply(story.p) }, 0)
        .fromTo('.tx-hint', { opacity: 1 }, { opacity: 0, duration: 0.05, immediateRender: false }, 0.005)
        .fromTo(
          '.tx-name-panel-left, .tx-bio-panel',
          { opacity: 1, y: 0 },
          { opacity: 0, y: -24, duration: 0.22, stagger: 0.04, immediateRender: false },
          0.2,
        )
        .fromTo('.tx-dock', { opacity: 1 }, { opacity: 0, duration: 0.08, immediateRender: false }, 0.8)
        .fromTo(
          '.tx-final',
          { opacity: 0, y: 30, pointerEvents: 'none' },
          { opacity: 1, y: 0, pointerEvents: 'auto', duration: 0.07 },
          0.92,
        );

      stRef.current = ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        animation: reduced ? undefined : tl,
        scrub: reduced ? false : 0.7,
        onUpdate(self) {
          if (!reduced) return;
          const p = self.progress > 0.8 ? 1 : self.progress > 0.35 ? 0.6 : 0;
          tl.progress(p);
          apply(p);
        },
      });

      apply(0);
    }, stageRef);

    return () => {
      offReveal();
      stRef.current = null;
      ctx.revert();
    };
  }, [reduced]);

  // Keep engine in sync once ready
  useEffect(() => {
    if (status !== 'ready') return;
    stRef.current?.update();
    const p = progressRef.current;
    const mobile = window.innerWidth < 700;
    engineRef.current?.setState({
      cell: (mobile ? 13 : 15) - smooth(0, 0.34, p) * (mobile ? 4 : 5),
      bloom: 0.3 + 0.7 * smooth(0.12, 0.58, p),
      pitch: 0.28 + 0.9 * smooth(0.3, 0.72, p),
      decode: smooth(0.66, 0.93, p),
    });
  }, [status]);

  const replay = () => {
    const st = stRef.current;
    if (!st) return;
    if (lenisRef.current) lenisRef.current.scrollTo(st.start, { duration: 2 });
    else window.scrollTo({ top: st.start, behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <main className="tx-root" data-status={status}>
      <section ref={trackRef} className="tx-track" aria-label="Transmission — Lakshan Ganesan rendered as live code">
        <div ref={stageRef} className="tx-stage">
          {status === 'failed' && (
            // eslint-disable-next-line @next/next/no-img-element -- already preloaded at this exact URL
            <img src={DESKTOP_PORTRAIT_SRC} crossOrigin="anonymous" alt="" className="tx-photo" />
          )}
          <canvas ref={canvasRef} className="tx-canvas" aria-hidden="true" />

          <HeroPanels />

          {/* Center Scroll Hint */}
          <div className="tx-hint" aria-hidden="true">
            <span className="tx-hint__in">Scroll to tune in</span>
          </div>

          {/* Center Glyph Set Dock */}
          <div className="tx-dock" role="radiogroup" aria-label="Glyph set" hidden={status !== 'ready'}>
            {SETS.map((s) => (
              <button
                key={s}
                type="button"
                role="radio"
                aria-checked={glyphs === s}
                className={glyphs === s ? 'is-active' : ''}
                onClick={() => setGlyphs(s)}
              >
                {s}
              </button>
            ))}
          </div>

          {/* Finale - appears at end of scroll (Website Fonts & Tailored Content) */}
          <div className="tx-final">

            <h2 className="tx-final__title">
              LAKSHAN G<em>.</em>
            </h2>
            <p className="tx-final__body">
              Engineering high-scale web platforms, intelligent AI agents, and blockchain protocols with precision and craft.
            </p>
            <div className="tx-final__actions">
              <a
                href="#about"
                className="tx-final__btn tx-final__btn--primary"
                onClick={(e) => {
                  e.preventDefault();
                  const about = document.getElementById('about');
                  if (about) {
                    const lenis = (window as any).__lenis;
                    if (lenis) lenis.scrollTo(about, { duration: 1.2 });
                    else about.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                EXPLORE WORK ↓
              </a>
              <button type="button" className="tx-final__btn tx-final__btn--secondary" onClick={replay}>
                REPLAY SIGNAL ↑
              </button>
            </div>
          </div>

          {status === 'loading' && (
            <div className="tx-loader" role="status">
              Tuning in…
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
