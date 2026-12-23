'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { HiddenClueWord } from '@/components/cipher/HiddenClueWord';
import { ProjectFields, ProjectShot } from '@/components/projects/ProjectParts';
import { PROJECTS } from '@/lib/projects';
import { prefersReducedMotion } from '@/lib/gpu';
import { cn } from '@/lib/utils';
import { DepthCard, TONES, type Tone } from '@/components/ui/DepthCard';
import { SceneGate } from '@/components/3d/SceneGate';
import { RailToc, type RailTocItem } from '@/components/ui/rail-toc';

const ArchitecturalDepthCanvas = dynamic(
  () => import('@/components/3d/ArchitecturalDepthCanvas').then((m) => m.ArchitecturalDepthCanvas),
  { ssr: false }
);

gsap.registerPlugin(ScrollTrigger);

/* -------------------------------------------------------------------------- */
/*  Content                                                                   */
/* -------------------------------------------------------------------------- */

type ChapterId = 'projects' | 'wins';

const CHAPTERS: ChapterId[] = ['projects', 'wins'];

interface Accolade {
  num: string;
  tag: string;
  stat: string;
  statNote: string;
  title: string;
  body: React.ReactNode;
  meta: string;
  lead?: boolean;
}

const ACCOLADES: Accolade[] = [
  {
    num: '01',
    tag: '1st Place',
    stat: '1st',
    statNote: 'out of 100+ teams',
    title: 'Build On Chain — NIT Calicut',
    body: 'Built and deployed an audited tokenization protocol and automated yield vault in a 36-hour sprint.',
    meta: 'Solidity · Foundry · DeFi',
    lead: true,
  },
  {
    num: '02',
    tag: 'Top 0.01%',
    stat: 'Top 0.01%',
    statNote: 'out of 50K+ applicants',
    title: 'Smart India Hackathon',
    body: 'Selected as a national finalist in India’s premier hackathon, engineering software for public infrastructure challenges.',
    meta: 'Ministry of Education · Govt. of India',
  },
  {
    num: '03',
    tag: 'Community',
    stat: '200+',
    statNote: 'builders mentored',
    title: 'Tech Hub Lead & Ambassador',
    body: 'Leading hands-on Web3 and AI workshops, mentoring junior developers, and driving tech initiatives on campus.',
    meta: 'Workshops · Mentorship',
  },
  {
    num: '04',
    tag: 'Research',
    stat: 'v4',
    statNote: 'Hook Incubator',
    title: 'Uniswap v4 & OpenLedger',
    body: 'Selected for the Uniswap v4 Hook cohort, researching custom liquidity hooks and decentralized AI data pipelines.',
    meta: 'AMM Hooks · Decentralized AI',
  },
  {
    num: '05',
    tag: 'Discipline',
    stat: 'Bronze',
    statNote: 'International Silambam',
    title: 'International Silambam Medalist',
    body: (
      <>
        Years of martial-arts training taught me precision, reaction speed, and{' '}
        <HiddenClueWord word="discipline" clueIndex={2} /> — the stamina I bring to engineering builds.
      </>
    ),
    meta: 'Physical Mastery · Focus',
  },
];

/* -------------------------------------------------------------------------- */
/*  Small pieces                                                              */
/* -------------------------------------------------------------------------- */

/** Splits a line into masked words that rise into place when the line enters. */
const MaskedLine: React.FC<{ text: string; className?: string }> = ({ text, className }) => (
  <span className={cn('h-line block', className)}>
    {text.split(' ').map((word, i) => (
      <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
        <span className="h-word inline-block will-change-transform">
          {word}
          {' '}
        </span>
      </span>
    ))}
  </span>
);

const PROJECT_LINK =
  'inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.04] px-3.5 py-2 text-white/80 transition-colors hover:border-[#FFA266] hover:text-white';

const ACCOLADE_TONES: Tone[] = ['accent', 'dark', 'light', 'dark', 'dark'];

/** Ids are looked up inside the horizontal track only (the mobile view reuses some ids). */
const RAIL_ITEMS: RailTocItem[] = [
  { id: 'showcase', label: 'Projects' },
  ...PROJECTS.map((p) => ({ id: `work-${p.slug}`, label: p.title, depth: 1 })),
  { id: 'recognition', label: 'Wins' },
  { id: 'about-next', label: 'Up next' },
];

/* -------------------------------------------------------------------------- */
/*  Section                                                                   */
/* -------------------------------------------------------------------------- */

export const WorkStorySection: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const chapterRefs = useRef<Record<ChapterId, HTMLDivElement | null>>({
    projects: null,
    wins: null,
  });

  const scrollToMilestones = () => {
    const el = document.getElementById('competitive-milestones');
    if (!el) return;
    const lenis = (window as any).__lenis;
    if (lenis) lenis.scrollTo(el, { duration: 1.2, immediate: prefersReducedMotion() });
    else el.scrollIntoView({ behavior: 'smooth' });
  };

  /** Vertical scroll position at which a chapter's first column sits at the left edge. */
  const scrollPositionFor = (id: ChapterId): number | null => {
    const st = ScrollTrigger.getById('story-horizontal');
    const track = trackRef.current;
    const marker = chapterRefs.current[id];
    if (!st || !track || !marker) return null;
    const distance = Math.max(1, track.scrollWidth - window.innerWidth);
    const offset = Math.min(distance, marker.offsetLeft);
    return st.start + (offset / distance) * (st.end - st.start);
  };

  const goToChapter = (id: ChapterId, immediate = prefersReducedMotion()) => {
    const target = scrollPositionFor(id);
    if (target === null) return;
    const lenis = (window as any).__lenis;
    if (lenis) lenis.scrollTo(target, { duration: 1.4, immediate });
    else window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
  };

  /** Left edge of an element inside the track, in track coordinates. */
  const trackLeftOf = (id: string): number | null => {
    const track = trackRef.current;
    const el = track?.querySelector<HTMLElement>(`#${id}`);
    if (!track || !el) return null;
    return el.getBoundingClientRect().left - track.getBoundingClientRect().left;
  };

  /** Continuous rail index (2.5 = halfway between items 2 and 3) from the current scroll. */
  const getRailPosition = useCallback((): number => {
    const st = ScrollTrigger.getById('story-horizontal');
    const track = trackRef.current;
    if (!st || !track) return 0;
    const distance = Math.max(1, track.scrollWidth - window.innerWidth);
    const progress = gsap.utils.clamp(0, 1, (window.scrollY - st.start) / Math.max(1, st.end - st.start));
    const reading = progress * distance + window.innerWidth * 0.5;
    const lefts = RAIL_ITEMS.map((item) => trackLeftOf(item.id) ?? Infinity);
    let i = -1;
    for (let k = 0; k < lefts.length; k++) if (lefts[k] <= reading) i = k;
    if (i < 0) return 0;
    if (i >= lefts.length - 1) return lefts.length - 1;
    const span = lefts[i + 1] - lefts[i];
    return i + (span > 0 ? gsap.utils.clamp(0, 1, (reading - lefts[i]) / span) : 0);
  }, []);

  /** Scroll so the chosen rail item lands just right of the rail gutter. */
  const goToRailItem = useCallback((index: number) => {
    const st = ScrollTrigger.getById('story-horizontal');
    const track = trackRef.current;
    const left = trackLeftOf(RAIL_ITEMS[index].id);
    if (!st || !track || left === null) return;
    const distance = Math.max(1, track.scrollWidth - window.innerWidth);
    const gutter = window.innerWidth * 0.06;
    const offset = index === 0 ? 0 : gsap.utils.clamp(0, distance, left - gutter);
    const target = st.start + (offset / distance) * (st.end - st.start);
    const lenis = (window as any).__lenis;
    if (lenis) lenis.scrollTo(target, { duration: 1.4, immediate: prefersReducedMotion() });
    else window.scrollTo({ top: target, behavior: 'smooth' });
  }, []);

  // Let the navbar jump into / read chapters without knowing the layout.
  useEffect(() => {
    const w = window as any;
    w.__storyGoTo = goToChapter;
    return () => {
      delete w.__storyGoTo;
      delete w.__storyChapter;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useGSAP(
    () => {
      const container = containerRef.current;
      const track = trackRef.current;
      const bg = bgRef.current;
      if (!container || !track) return;

      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);

      const skewTargets = gsap.utils.toArray<HTMLElement>('.h-skew', track);
      const skewTo = skewTargets.length
        ? gsap.quickTo(skewTargets, 'skewX', { duration: 0.6, ease: 'power3.out' })
        : null;
      let settle: ReturnType<typeof setTimeout> | undefined;
      
      const chapterAt = (x: number): ChapterId => {
        let current: ChapterId = 'projects';
        for (const id of CHAPTERS) {
          const el = chapterRefs.current[id];
          if (el && el.offsetLeft <= x) current = id;
        }
        return current;
      };

      // 1. The main horizontal move — 1:1 with vertical scroll so it feels native.
      const move = gsap.to(track, {
        x: () => -getDistance(),
        ease: 'none',
        scrollTrigger: {
          id: 'story-horizontal',
          trigger: container,
          pin: true,
          pinSpacing: true,
          scrub: 0.6,
          start: 'top top',
          end: () => `+=${getDistance()}`,
          invalidateOnRefresh: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            scrollProgressRef.current = self.progress;
            scrollVelocityRef.current = self.getVelocity() / 1000;
            if (percentRef.current) {
              percentRef.current.textContent = String(Math.round(self.progress * 100)).padStart(2, '0');
            }

            const chapter = chapterAt(self.progress * getDistance() + window.innerWidth * 0.55);
            (window as any).__storyChapter = chapter;

            // Velocity skew on the project frames — gives the strip some weight.
            if (skewTo && !reduceMotion) {
              skewTo(gsap.utils.clamp(-5, 5, self.getVelocity() / -400));
              clearTimeout(settle);
              settle = setTimeout(() => skewTo(0), 140);
            }
          },
        },
      });

      // 2. Oversized background words drift slower than the content.
      if (bg) {
        gsap.to(bg, {
          x: () => -getDistance() * 0.35,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: () => `+=${getDistance()}`,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
      }

      if (reduceMotion) return;

      // 3. Headline words rise as each line enters from the right.
      gsap.utils.toArray<HTMLElement>('.h-line', track).forEach((line) => {
        gsap.from(line.querySelectorAll('.h-word'), {
          yPercent: 110,
          rotate: 4,
          duration: 1,
          ease: 'expo.out',
          stagger: 0.06,
          scrollTrigger: {
            trigger: line,
            containerAnimation: move,
            start: 'left 92%',
            toggleActions: 'play none none reverse',
          },
        });
      });

      // 4. Blocks fade up when they enter.
      gsap.utils.toArray<HTMLElement>('.h-reveal', track).forEach((el) => {
        gsap.from(el, {
          y: 40,
          opacity: 0,
          duration: 1.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: el,
            containerAnimation: move,
            start: 'left 95%',
            toggleActions: 'play none none reverse',
          },
        });
      });

      // 5. Project frames open like a shutter, and their content parallaxes inside.
      gsap.utils.toArray<HTMLElement>('.h-frame', track).forEach((frame) => {
        gsap.fromTo(
          frame,
          { clipPath: 'inset(0% 0% 0% 100%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              containerAnimation: move,
              start: 'left 100%',
              end: 'left 55%',
              scrub: true,
            },
          }
        );
        const inner = frame.querySelector('.h-parallax');
        if (inner) {
          gsap.fromTo(
            inner,
            { xPercent: 4 },
            {
              xPercent: -4,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                containerAnimation: move,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        }
      });

      // 6. Cards swing in from depth on the right, sit flat in the middle,
      //    and fold slightly away as they leave on the left.
      gsap.utils.toArray<HTMLElement>('.h-card', track).forEach((card) => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: card,
              containerAnimation: move,
              start: 'left right',
              end: 'right left',
              scrub: true,
            },
          })
          .fromTo(
            card,
            { rotateY: -22, rotateX: 3, z: -220, xPercent: 10, opacity: 0.4, transformOrigin: '0% 50%' },
            { rotateY: 0, rotateX: 0, z: 0, xPercent: 0, opacity: 1, ease: 'power2.out', duration: 1 }
          )
          .to(card, { rotateY: 0, rotateX: 0, duration: 0.65 })
          .to(card, {
            rotateY: 14,
            rotateX: -2,
            z: -150,
            opacity: 0.45,
            transformOrigin: '100% 50%',
            ease: 'power2.in',
            duration: 1,
          });
      });

      return () => clearTimeout(settle);
    },
    { scope: containerRef }
  );

  return (
    <div id="projects" className="w-full relative block">
      <div
        ref={containerRef}
        className="relative w-full h-screen overflow-hidden bg-[#080808] text-[#E8E5DF] scroll-mt-6"
      >
        {/* ------------------------------------------------------------------ */}
        {/* Background: 3D calibrated spatial depth rig + outlined words       */}
        {/* ------------------------------------------------------------------ */}
        <SceneGate decorative className="pointer-events-none absolute inset-0 z-0 opacity-85">
          {(scene) => (
            <ArchitecturalDepthCanvas
              progressRef={scrollProgressRef}
              velocityRef={scrollVelocityRef}
              {...scene}
            />
          )}
        </SceneGate>
        <div
          ref={bgRef}
          aria-hidden="true"
          className="absolute inset-y-0 left-0 flex items-center gap-[30vw] pl-[60vw] whitespace-nowrap pointer-events-none select-none will-change-transform"
        >
          {['Projects', 'Wins'].map((word) => (
            <span
              key={word}
              className="font-display uppercase leading-none text-transparent text-[42vh] tracking-tight"
              style={{ WebkitTextStroke: '1px rgba(232,229,223,0.045)' }}
            >
              {word}
            </span>
          ))}
        </div>

        {/* Soft warm light that stays put while everything moves past it */}
        <div
          aria-hidden="true"
          className="absolute -bottom-[30vh] left-1/2 -translate-x-1/2 w-[90vw] h-[60vh] rounded-[100%] bg-[radial-gradient(closest-side,rgba(199,91,50,0.10),transparent)] pointer-events-none"
        />

        {/* ------------------------------------------------------------------ */}
        {/* Track                                                               */}
        {/* ------------------------------------------------------------------ */}
        <div
          ref={trackRef}
          className="relative z-10 flex h-full w-max items-stretch will-change-transform"
        >
          {/* ======================= INTRO ======================= */}
          <section className="relative flex h-full w-[58vw] shrink-0 flex-col justify-between pl-[6vw] pr-[4vw] pt-[16vh] pb-[20vh]">
            <div className="h-reveal flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-white/70">
              <span className="text-[#E06D43]">(01)</span>
              <span>Overview</span>
            </div>

            <h2 className="font-display uppercase leading-[0.86] tracking-[-0.01em] text-[clamp(64px,15vh,176px)] text-[#F2EFE9]">
              <MaskedLine text="The" />
              <MaskedLine text="work &" />
              <span className="h-line block">
                <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
                  <span className="h-word inline-block font-serif italic normal-case tracking-[-0.03em] text-[#E06D43] text-[0.92em] pr-[0.06em]">
                    wins.
                  </span>
                </span>
              </span>
            </h2>

            <div className="h-reveal flex items-end justify-between gap-10">
              <p className="max-w-[34ch] text-[15px] leading-relaxed text-white/70">
                Live web apps, desktop software and Web3 protocols, then the hackathons behind them. Keep scrolling; the page moves sideways.
              </p>
              <div className="flex shrink-0 items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-white/70">
                Scroll
                <span className="relative flex h-px w-16 overflow-hidden bg-white/15">
                  <span className="absolute inset-y-0 left-0 w-1/2 bg-[#E06D43] animate-[hscroll-hint_1.8s_ease-in-out_infinite]" />
                </span>
              </div>
            </div>
          </section>

          {/* ======================= 01 PROJECTS ======================= */}
          <div
            id="showcase"
            ref={(el) => {
              chapterRefs.current.projects = el;
            }}
            className="flex h-full shrink-0 items-center gap-[1.4vw] pr-[7vw]"
          >
            <section className="relative flex h-full w-[40vw] shrink-0 flex-col justify-between pl-[5vw] pr-[3vw] pt-[16vh] pb-[20vh]">
              <div className="h-reveal font-mono text-xs uppercase tracking-[0.2em] text-white/70">
                <span className="text-[#E06D43]">01</span>
                <span className="mx-2 text-white/70">/</span>
                Featured projects
              </div>

              <h2 className="font-display uppercase leading-[0.86] text-[clamp(64px,15vh,176px)] text-[#F2EFE9]">
                <MaskedLine text="Selected" />
                <span className="h-line block">
                  <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
                    <span className="h-word inline-block font-serif italic normal-case tracking-[-0.03em] text-[#E06D43] text-[0.92em]">
                      projects
                    </span>
                  </span>
                </span>
              </h2>

              <div className="h-reveal flex items-end justify-between gap-8">
                <p className="max-w-[30ch] text-[15px] leading-relaxed text-white/70">
                  Every card is <HiddenClueWord word="proof" clueIndex={0} /> of real engineering, from the problem to what I built.
                </p>
                <a
                  href="https://github.com/lakshangan?tab=repositories"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/gh inline-flex shrink-0 items-center gap-2 rounded-full bg-[#ECE8E1] px-4 py-2 text-[13px] font-medium text-[#141312] transition-colors hover:bg-[#E06D43]"
                >
                  All other projects on GitHub
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/gh:-translate-y-0.5 group-hover/gh:translate-x-0.5" />
                </a>
              </div>
            </section>

            {PROJECTS.map((p, i) => (
              <DepthCard
                key={p.slug}
                id={`work-${p.slug}`}
                tone="dark"
                className="flex flex-col p-3"
                style={{ width: 'clamp(400px, min(36vw, 82vh), 620px)', marginTop: i % 2 ? '1vh' : '-5vh' }}
              >
                <div className="h-frame relative aspect-[16/8.5] w-full overflow-hidden rounded-[18px] bg-[#0b0b0b]">
                  <div className="h-parallax absolute -inset-x-[5%] inset-y-0">
                    <ProjectShot
                      project={p}
                      sizes="(max-width: 1280px) 460px, 40vw"
                      className="transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/card:scale-[1.04]"
                    />
                  </div>
                </div>

                <div className="flex flex-1 flex-col px-3 pt-4 pb-2">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display uppercase text-[clamp(26px,4vh,40px)] leading-none text-[#F2EFE9] transition-colors duration-500 group-hover/card:text-[#E06D43]">
                      {p.title}
                    </h3>
                    <span className="shrink-0 rounded-full bg-white/[0.06] px-3 py-1 font-mono text-xs text-white/75">
                      {p.kind}
                    </span>
                  </div>
                  <ProjectFields project={p} className="my-4 grid grid-cols-2 gap-x-5 gap-y-3" />
                  <div className="mt-auto flex items-center gap-2 border-t border-white/[0.08] pt-4 font-mono text-xs">
                    {p.caseStudy && (
                      <Link
                        href={`/projects/${p.slug}`}
                        className="rounded-full bg-[#ECE8E1] px-4 py-2 font-semibold text-[#141312] transition-colors duration-300 hover:bg-[#E06D43]"
                      >
                        Case study
                      </Link>
                    )}
                    {p.live && (
                      <a
                        href={p.live.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${p.live.label}: ${p.title}`}
                        className={PROJECT_LINK}
                      >
                        {p.live.label}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                    {p.source && (
                      <a
                        href={p.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Source code: ${p.title}`}
                        className={PROJECT_LINK}
                      >
                        Source
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </DepthCard>
            ))}

            {/* Explore All Other Projects on GitHub Card */}
            <DepthCard
              tone="dark"
              className="flex flex-col justify-between p-7"
              style={{
                width: 'clamp(280px, 22vw, 360px)',
                height: 'min(44vh, 420px)',
                marginTop: '-2vh',
              }}
            >
              <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.18em] text-white/70">
                <span className="text-[#E06D43]">+ MORE</span>
                <span>GITHUB</span>
              </div>
              <div className="space-y-3">
                <h3 className="font-display text-4xl uppercase leading-none text-[#F2EFE9]">
                  All other projects
                </h3>
                <p className="text-[13.5px] leading-relaxed text-white/70">
                  Explore my full archive of Web3 protocols, AI tools, experiments, and open-source repositories on GitHub.
                </p>
              </div>
              <a
                href="https://github.com/lakshangan?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
                className="group/all inline-flex items-center justify-between rounded-full bg-[#ECE8E1] px-5 py-3 text-xs font-mono font-semibold uppercase tracking-wider text-[#141312] transition-colors hover:bg-[#E06D43] hover:text-white"
              >
                <span>View All on GitHub</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/all:-translate-y-0.5 group-hover/all:translate-x-0.5" />
              </a>
            </DepthCard>
          </div>

          {/* ======================= 02 WINS ======================= */}
          <div
            id="recognition"
            ref={(el) => {
              chapterRefs.current.wins = el;
            }}
            className="flex h-full shrink-0 items-center gap-[1.4vw] pr-[7vw]"
          >
            {ACCOLADES.map((a, i) => {
              const toneName = ACCOLADE_TONES[i];
              const t = TONES[toneName];
              return (
                <DepthCard
                  key={a.num}
                  tone={toneName}
                  className="flex flex-col justify-between p-6"
                  style={{
                    width: a.lead ? 'clamp(360px, 30vw, 500px)' : 'clamp(300px, 23vw, 380px)',
                    height: 'max(510px, min(60vh, 580px))',
                    marginTop: i % 2 ? '3vh' : '-3vh',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className={cn('rounded-full px-3 py-1 font-mono text-xs uppercase tracking-[0.16em]', t.chip)}>
                      {a.tag}
                    </span>
                    <span className={cn('font-mono text-xs tabular-nums', t.faint)}>
                      {a.num} / {String(ACCOLADES.length).padStart(2, '0')}
                    </span>
                  </div>

                  <div>
                    <div
                      className={cn(
                        'font-display uppercase leading-[0.8] tracking-[-0.01em] transition-colors duration-500',
                        a.stat.length > 6 ? 'text-[clamp(52px,8vh,92px)]' : a.stat.length > 4 ? 'text-[clamp(72px,12vh,140px)]' : 'text-[clamp(88px,16vh,180px)]',
                        toneName === 'dark' && 'group-hover/card:text-[#E06D43]'
                      )}
                    >
                      {a.stat}
                    </div>
                    <div className={cn('mt-2 font-serif italic text-[17px]', t.muted)}>{a.statNote}</div>
                  </div>

                  <div className={cn('space-y-2.5 border-t pt-5', t.rule)}>
                    <h3 className="text-[18px] font-semibold leading-snug tracking-[-0.01em]">{a.title}</h3>
                    <p className={cn('text-[13.5px] leading-relaxed', t.muted)}>{a.body}</p>
                    <div className={cn('pt-1 font-mono text-xs uppercase tracking-[0.16em]', t.faint)}>{a.meta}</div>
                  </div>
                </DepthCard>
              );
            })}
          </div>

          {/* ======================= OUTRO ======================= */}
          <section id="about-next" className="relative flex h-full w-[46vw] shrink-0 flex-col items-start justify-center border-l border-white/[0.08] pl-[6vw] pr-[6vw]">
            <div className="h-reveal mb-6 font-mono text-xs uppercase tracking-[0.2em] text-white/70">
              Up next
            </div>
            <button
              type="button"
              onClick={scrollToMilestones}
              className="group/next text-left"
              aria-label="Continue to milestones"
            >
              <span className="block font-display uppercase leading-[0.86] text-[clamp(56px,12vh,150px)] text-[#F2EFE9] transition-colors duration-500 group-hover/next:text-[#E06D43]">
                <MaskedLine text="The" />
                <MaskedLine text="milestones" />
              </span>
              <span className="mt-8 inline-flex h-16 w-16 items-center justify-center rounded-full border border-white/20 text-white/80 transition-all duration-500 group-hover/next:border-[#E06D43] group-hover/next:bg-[#E06D43] group-hover/next:text-[#080808]">
                <ArrowDown className="h-6 w-6 transition-transform duration-500 group-hover/next:translate-y-1" />
              </span>
            </button>
          </section>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/* Bottom rail map + progress                                         */}
        {/* ------------------------------------------------------------------ */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[22vh] bg-gradient-to-t from-[#080808] via-[#080808]/85 to-transparent"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 px-[clamp(24px,3vw,56px)] pb-[4vh]">
          <div className="flex items-end justify-between gap-8">
            <RailToc
              items={RAIL_ITEMS}
              title="The map"
              orientation="horizontal"
              indent={9}
              getPosition={getRailPosition}
              onSelectItem={goToRailItem}
              className="pointer-events-auto text-[12.5px]"
            />
            <div className="mb-1 flex shrink-0 items-center gap-2 font-mono text-xs tabular-nums tracking-[0.18em] text-white/70">
              <span ref={percentRef}>00</span>
              <span className="text-white/70">%</span>
              <ArrowRight className="ml-1 h-3.5 w-3.5 text-white/70" />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default WorkStorySection;
