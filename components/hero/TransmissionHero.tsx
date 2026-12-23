'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import TechText from '@/components/ui/TechText';
import type { GlyphSet, TransmissionEngine } from './TransmissionEngine';
import { HeroBio, HeroName, HeroPortrait } from './HeroParts';
import { getGpuTier, whenIdle } from '@/lib/gpu';
import { onHeroReady, onHeroReveal, setHeroReady, setHeroSettled } from '@/lib/heroReveal';

gsap.registerPlugin(ScrollTrigger);

const MONO = '"IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace';
const SETS: GlyphSet[] = ['ascii', 'binary', 'blocks'];

/** Seconds for the portrait to fly in and assemble. Starts once the engine has drawn its first frame. */
const INTRO_DURATION = 2.9;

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
  const introRef = useRef(0);
  const reduced = usePrefersReducedMotion();

  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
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
    const onVis = () => (document.hidden || !inView ? engine?.pause() : engine?.play());

    // The photo is already on screen, so giving up just means leaving it there
    const showFallback = (reason?: unknown) => {
      if (disposed) return;
      if (reason) console.warn('[transmission] showing the photo instead of 3D', reason);
      engine?.dispose();
      engine = null;
      engineRef.current = null;
      setStatus('fallback');
      setHeroSettled(true);
    };

    const start = async () => {
      const tier = reduced ? 'none' : getGpuTier();
      if (tier === 'none') return showFallback();
      try {
        const [{ TransmissionEngine }] = await Promise.all([
          import('./TransmissionEngine'),
          Promise.race([
            document.fonts?.load(`500 50px ${MONO}`),
            new Promise((r) => setTimeout(r, 2000)),
          ]),
        ]);
        if (disposed) return;
        engine = new TransmissionEngine(canvas, {
          font: MONO,
          quality: tier,
          onPortrait: () => !disposed && setHeroReady(true),
          onTooSlow: () => showFallback('frame rate too low'),
        });
      } catch (err) {
        return showFallback(err);
      }
      engineRef.current = engine;
      engine.resize(stage.clientWidth, stage.clientHeight);
      engine.setIntro(introRef.current);
      ro = new ResizeObserver(() => engine?.resize(stage.clientWidth, stage.clientHeight));
      ro.observe(stage);
      io = new IntersectionObserver(([e]) => {
        inView = e.isIntersecting;
        onVis();
      });
      if (trackRef.current) io.observe(trackRef.current);
      document.addEventListener('visibilitychange', onVis);
      canvas.addEventListener('webglcontextlost', onLost);
      onVis();
      setStatus('ready');
    };
    // Text and photo first, three.js afterwards
    const cancelStart = whenIdle(start);

    const onLost = (e: Event) => {
      e.preventDefault();
      showFallback('context lost');
    };

    return () => {
      disposed = true;
      cancelStart();
      setHeroReady(false);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      engine?.dispose();
      engineRef.current = null;
    };
  }, [reduced]);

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
    const setIntro = (v: number) => {
      introRef.current = v;
      engineRef.current?.setIntro(v);
    };
    setIntro(reduced ? 1 : 0);

    const ctx = gsap.context(() => {
      let intro: gsap.core.Timeline | null = null;
      if (!reduced) {
        const fly = { p: 0 };
        intro = gsap
          .timeline({ paused: true, defaults: { ease: 'expo.out' }, onComplete: () => setHeroSettled(true) })
          .to(fly, { p: 1, duration: INTRO_DURATION, ease: 'none', onUpdate: () => setIntro(fly.p) }, 0)
          .call(() => engineRef.current?.landingPulse(), undefined, INTRO_DURATION * 0.8)
          .from('.tx-dock, .tx-hint', { opacity: 0, duration: 0.8 }, INTRO_DURATION * 0.8)
          .from('.tx-dock button', { opacity: 0, duration: 1.2, stagger: 0.08 }, INTRO_DURATION * 0.8);
        let offPlay = () => {};
        const offReady = onHeroReady(() => {
          offPlay = onHeroReveal(() => intro?.play());
        });
        offReveal = () => {
          offReady();
          offPlay();
        };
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
    <div className="tx-root" data-status={status}>
      <section ref={trackRef} className="tx-track" aria-label="Transmission — Lakshan Ganesan rendered as live code">
        <div ref={stageRef} className="tx-stage">
          <HeroPortrait />
          <canvas ref={canvasRef} className="tx-canvas" aria-hidden="true" />

          {/* Bottom left: the interactive wordmark */}
          <HeroName>
            <TechText
              text="LAKSHAN G"
              fontWeight={400}
              fontSize={86}
              letterSpacing={0.04}
              align="left"
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={16}
              intro="none"
              clickKick={true}
              draggable={true}
              guides={false}
              sweep={false}
              labels={false}
              color="#F5F5F7"
              accentColor="#FFA266"
              fontFamily="'Bebas Neue', var(--font-display), sans-serif"
              className="font-display"
            />
          </HeroName>

          {/* Bottom right: bio card with contact and resume */}
          <HeroBio />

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
                href="#projects"
                className="tx-final__btn tx-final__btn--primary"
                onClick={(e) => {
                  e.preventDefault();
                  const work = document.getElementById('projects');
                  if (work) {
                    const lenis = (window as any).__lenis;
                    if (lenis) lenis.scrollTo(work, { duration: 1.2 });
                    else work.scrollIntoView({ behavior: 'smooth' });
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
        </div>
      </section>
    </div>
  );
}
