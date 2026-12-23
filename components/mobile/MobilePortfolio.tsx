'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform } from 'framer-motion';
import {
  ArrowUpRight,
  Mail,
  Copy,
  Check,
  Award,
  ArrowUp,
  ChevronDown,
} from 'lucide-react';
import { FaGithub, FaLinkedin, FaXTwitter, FaInstagram } from 'react-icons/fa6';
import { PORTFOLIO_DATA } from '@/lib/portfolioData';
import { PROJECTS } from '@/lib/projects';
import { ProjectFields, ProjectShot } from '@/components/projects/ProjectParts';
import { ResumeDownloadButton } from '@/components/ui/ResumeDownloadButton';
import { prefersReducedMotion } from '@/lib/gpu';
import { SECTIONS, type SectionId } from '@/lib/sections';
import { WINS, type Win } from '@/lib/wins';
import { Testimonials } from '@/components/testimonials/Testimonials';
import { MobilePortrait } from './MobilePortrait';
import { PhotoLightbox } from './PhotoLightbox';
import { CountUp, ScrollRail, cardReveal } from './mobileMotion';

const CERTIFICATE = WINS.find((w) => w.title.startsWith('MyGov')) ?? null;

const FOCUS_AREAS = [
  {
    id: 'fullstack',
    title: 'Full Stack Web',
    subtitle: 'Responsive apps, clean UI, scalable backends',
    badge: 'React • Next.js • Node',
    detail: 'End-to-end TypeScript applications with Next.js App Router, PostgreSQL, edge caching, and 60fps micro-interactions.',
  },
  {
    id: 'ai',
    title: 'AI & Smart Tools',
    subtitle: 'Claude MCP workflows, research & video automation',
    badge: 'Claude • MCP • Agents',
    detail: 'End-to-end Claude + MCP connector workflows for competitor analysis, deep research, AI avatar video generation, and multi-platform social scheduling.',
  },
  {
    id: 'web3',
    title: 'Web3 & Protocols',
    subtitle: 'Smart contracts, DeFi logic, and EVM testing',
    badge: 'Solidity • Hardhat • DeFi',
    detail: 'Audited EVM smart contracts, Foundry fuzz testing, Uniswap v4 liquidity hooks, and decentralized tokenization vaults.',
  },
] as const;

type ProjectCategory = 'ALL' | 'WEB3' | 'AI & WEB';

const PROJECT_LINK =
  'flex-1 whitespace-nowrap py-2.5 px-4 rounded-full bg-white/[0.06] border border-white/[0.15] text-white font-medium flex items-center justify-center gap-1.5';

const SPRING_SNAPPY = { type: 'spring' as const, stiffness: 420, damping: 28 };

export const MobilePortfolio: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('ALL');
  const [activePhoto, setActivePhoto] = useState<Win | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [activeNav, setActiveNav] = useState<SectionId | null>(null);
  const [expandedFocus, setExpandedFocus] = useState<string | null>(null);

  const { scrollY } = useScroll();
  const heroImgY = useTransform(scrollY, [0, 500], [0, 48]);
  const heroImgScale = useTransform(scrollY, [0, 500], [1, 1.06]);

  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.42;
      let current: SectionId | null = null;
      for (const { id } of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      setActiveNav(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const filteredProjects = PROJECTS.filter(
    (p) => selectedCategory === 'ALL' || p.filters.includes(selectedCategory),
  );

  const handleCopyEmail = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(PORTFOLIO_DATA.personal.email);
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2200);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  const handleJumpTo = (e: React.MouseEvent<HTMLAnchorElement>, id: SectionId) => {
    e.preventDefault();
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#050507] text-[#f5f5f7] overflow-x-hidden font-sans selection:bg-white/20 selection:text-white pb-16">
      {/* ──────────────────────────────────────────────────────────────────────────
          FLOATING APPLE DYNAMIC PILL HEADER (With Bouncy Entrance & Active Pill)
      ────────────────────────────────────────────────────────────────────────── */}
      <header className="fixed top-3 inset-x-3 max-w-md mx-auto z-50">
        <nav
          aria-label="Primary navigation"
          className="h-12 px-1.5 min-[380px]:px-2 rounded-full bg-black/80 backdrop-blur-lg border border-white/[0.12] flex items-center justify-between shadow-[0_8px_32px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)]"
        >
          {/* Identity Wordmark */}
          <motion.a
            href="#"
            data-mob-nav-logo
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
            }}
            whileTap={{ scale: 0.92 }}
            className="group shrink-0 px-1.5 py-2.5 flex items-center"
            aria-label="Lakshan - Home"
          >
            <span className="text-[13.5px] font-semibold tracking-tight bg-gradient-to-r from-white via-white/95 to-white/80 bg-clip-text text-transparent">
              Lakshan
            </span>
          </motion.a>

          {/* Interactive Jump Pills with Sliding Active Pill */}
          <div className="flex min-w-0 items-center overflow-x-auto text-xs font-medium [scrollbar-width:none]">
            {SECTIONS.map((item) => {
              const isActive = activeNav === item.id;
              const isContact = item.id === 'contact';
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={(e) => handleJumpTo(e, item.id)}
                  className={`relative shrink-0 px-[4.5px] min-[380px]:px-[7px] py-2.5 rounded-full transition-colors active:scale-95 ${
                    isActive
                      ? isContact
                        ? 'text-black font-semibold'
                        : 'text-white font-semibold'
                      : isContact
                      ? 'text-white/85'
                      : 'text-white/70'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="mob-nav-pill"
                      transition={SPRING_SNAPPY}
                      className={`absolute inset-0 rounded-full ${
                        isContact ? 'bg-white shadow-sm' : 'bg-white/[0.14] border border-white/[0.12]'
                      }`}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </a>
              );
            })}
          </div>
        </nav>
      </header>

      {/* ──────────────────────────────────────────────────────────────────────────
          APPLE KEYNOTE HERO (Parallax Portrait + Tactile Buttons)
      ────────────────────────────────────────────────────────────────────────── */}
      <section className="relative flex flex-col justify-end px-5 pt-[34svh] pb-6 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none select-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 bg-white/[0.03] rounded-full blur-[100px]" />
          <div className="absolute bottom-1/4 right-0 w-60 h-60 bg-white/[0.02] rounded-full blur-[90px]" />
        </div>

        {/* Parallax Portrait Background */}
        <motion.div
          style={{ y: heroImgY, scale: heroImgScale }}
          className="absolute inset-0 z-0 flex items-start justify-center pointer-events-none select-none overflow-hidden"
        >
          <div
            className="relative h-[56svh] w-full max-w-md mx-auto"
            style={{
              maskImage: 'linear-gradient(to bottom, black 0%, black 60%, transparent 98%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 60%, transparent 98%)',
            }}
          >
            <MobilePortrait scrollY={scrollY} />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#050507] via-[#050507]/80 to-transparent" />
        </motion.div>

        {/* Hero Content with Staggered Spring Entrance */}
        <div
          className="relative z-10 w-full max-w-md mx-auto flex flex-col items-center text-center space-y-4"
        >
          <div className="space-y-1">
            <h1 className="text-[11.5vw] xs:text-5xl font-extrabold tracking-tight text-white leading-[1.05]">
              Lakshan Ganesan
            </h1>
            <p className="text-sm font-medium text-white/70 tracking-tight">
              Full-Stack Developer <span className="text-white/70">•</span> Web3 &amp; AI Builder
            </p>
          </div>

          <p className="text-sm text-white/70 leading-relaxed max-w-xs mx-auto font-normal">
            I build fast web apps, smart contracts, and AI tools with a focus on clean design and smooth user experience.
          </p>

          <div className="flex items-center justify-center gap-2.5 pt-1 w-full max-w-xs">
            <motion.a
              href="#contact"
              onClick={(e) => handleJumpTo(e, 'contact')}
              whileTap={{ scale: 0.94 }}
              className="flex-1 py-2.5 px-4 rounded-full bg-white text-black font-semibold text-xs tracking-tight hover:bg-white/90 transition-colors text-center shadow-lg"
            >
              Get in Touch
            </motion.a>
            <ResumeDownloadButton variant="mobile" />
          </div>
        </div>
      </section>

      {/* ──────────────────────────────────────────────────────────────────────────
          SELECTED WORK (Spring Segmented Control + Expandable Details)
      ────────────────────────────────────────────────────────────────────────── */}
      <motion.section
        id="projects"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="px-4 py-8 max-w-md mx-auto space-y-5 scroll-mt-20"
      >
        <div>
          <h2 className="text-xs font-mono font-medium uppercase tracking-wider text-white/70">Selected Work</h2>
          <p className="text-lg font-bold text-white tracking-tight mt-0.5">Things I&apos;ve Built</p>
        </div>

        {/* Apple Segmented Control with Spring-Sliding Indicator */}
        <div className="p-1 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-between relative">
          {(['ALL', 'WEB3', 'AI & WEB'] as ProjectCategory[]).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat)}
                className={`relative flex-1 py-1.5 text-xs font-medium rounded-full transition-colors text-center ${
                  active ? 'text-black font-semibold' : 'text-white/70 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mob-cat-pill"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-full bg-white shadow-sm"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Animated Project Cards */}
        <motion.div layout className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project) => (
              <motion.article
                layout
                key={project.slug}
                {...cardReveal()}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-3xl bg-white/[0.03] border border-white/[0.08] p-3 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-[#0b0b0b]">
                  <ProjectShot project={project} sizes="(max-width: 448px) 92vw, 416px" />
                </div>

                <div className="space-y-3.5 px-2 pb-2 pt-4">
                  <div>
                    <p className="font-mono text-xs text-white/70">{project.kind}</p>
                    <h3 className="mt-1 text-xl font-bold text-white tracking-tight">{project.title}</h3>
                    <p className="mt-1 text-sm text-white/75 leading-relaxed">{project.tagline}</p>
                  </div>

                  <ProjectFields project={project} className="space-y-3" />

                  <ul className="flex flex-wrap gap-1.5">
                    {project.tech.map((tech) => (
                      <li
                        key={tech}
                        className="px-2 py-0.5 text-xs font-mono text-white/75 bg-white/[0.05] rounded-md border border-white/[0.06]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-2 pt-1 text-sm">
                    {project.caseStudy && (
                      <Link
                        href={`/projects/${project.slug}`}
                        className="flex-1 whitespace-nowrap py-2.5 px-4 rounded-full bg-white text-black font-semibold text-center"
                      >
                        Case study
                      </Link>
                    )}
                    {project.live && (
                      <a
                        href={project.live.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.live.label}: ${project.title}`}
                        className={PROJECT_LINK}
                      >
                        {project.live.label}
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>
                    )}
                    {project.source && (
                      <a
                        href={project.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Source code: ${project.title}`}
                        className={PROJECT_LINK}
                      >
                        <FaGithub className="w-4 h-4" aria-hidden="true" />
                        Source
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        <motion.a
          whileTap={{ scale: 0.97 }}
          href="https://github.com/lakshangan?tab=repositories"
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 px-4 rounded-2xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] text-white font-medium text-xs tracking-tight flex items-center justify-center gap-2 transition-colors"
        >
          <FaGithub className="w-4 h-4" />
          <span>View All Other Projects on GitHub</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-white/70" />
        </motion.a>
      </motion.section>

      {/* ──────────────────────────────────────────────────────────────────────────
          WINS (honours, stage wins and leadership in one place)
      ────────────────────────────────────────────────────────────────────────── */}
      <motion.section
        id="wins"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="px-4 py-8 max-w-md mx-auto space-y-4 scroll-mt-20"
      >
        <div>
          <h2 className="text-xs font-mono font-medium uppercase tracking-wider text-white/70">Wins</h2>
          <p className="text-lg font-bold text-white tracking-tight mt-0.5">Awards &amp; Leadership</p>
        </div>

        <dl className="grid grid-cols-2 gap-2.5">
          {[
            { to: 25, label: 'Hackathons competed' },
            { to: 20, label: 'Finalist finishes' },
          ].map(({ to, label }) => (
            <div key={label} className="flex flex-col-reverse rounded-3xl bg-white/[0.03] border border-white/[0.08] p-4">
              <dt className="text-xs text-white/75">{label}</dt>
              <dd className="font-mono text-3xl font-extrabold text-white">
                <CountUp to={to} suffix="+" />
              </dd>
            </div>
          ))}
        </dl>

        <ul className="space-y-2.5">
          {WINS.map((win) => {
            const card = (
              <>
                <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white/[0.05]">
                  {win.photo ? (
                    <Image src={win.photo.src} alt="" fill sizes="80px" className="object-cover" />
                  ) : (
                    <Award className="h-6 w-6 text-[#FFA266]" aria-hidden="true" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold leading-snug text-white">{win.title}</span>
                  <span className="mt-1 block text-[13px] leading-snug text-white/75">{win.detail}</span>
                </span>
                {win.photo && <ArrowUpRight className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />}
              </>
            );
            const box = 'flex w-full items-center gap-4 rounded-3xl bg-white/[0.03] border border-white/[0.08] p-3 pr-4 text-left';
            return (
              <motion.li key={win.title} {...cardReveal()}>
                {win.photo ? (
                  <button type="button" aria-haspopup="dialog" className={box} onClick={() => setActivePhoto(win)}>
                    {card}
                  </button>
                ) : (
                  <div className={box}>{card}</div>
                )}
              </motion.li>
            );
          })}
        </ul>
      </motion.section>

      <PhotoLightbox win={activePhoto} onClose={() => setActivePhoto(null)} />

      {/* ──────────────────────────────────────────────────────────────────────────
          CAREER & JOURNEY
      ────────────────────────────────────────────────────────────────────────── */}
      <motion.section
        id="experience"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="px-4 py-8 max-w-md mx-auto space-y-4 scroll-mt-20"
      >
        <div>
          <h2 className="text-xs font-mono font-medium uppercase tracking-wider text-white/70">Journey</h2>
          <p className="text-lg font-bold text-white tracking-tight mt-0.5">Experience &amp; Roles</p>
        </div>

        <div className="relative rounded-3xl bg-white/[0.03] border border-white/[0.08] divide-y divide-white/[0.06] overflow-hidden shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
          <ScrollRail />
          {PORTFOLIO_DATA.experience.map((exp, idx) => {
            const isCampusAmbassador = exp.company.toLowerCase().includes('mygov');
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: 28 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '0px 0px -12% 0px' }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="p-4 space-y-2 hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-white/70 font-semibold">{exp.year}</span>
                  {exp.isCurrent ? (
                    <span className="px-2 py-0.5 text-xs font-mono rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-medium">
                      Current
                    </span>
                  ) : isCampusAmbassador ? (
                    <span className="px-2 py-0.5 text-xs font-mono rounded-full bg-white/[0.06] text-white/70 border border-white/[0.08] font-medium">
                      Govt of India
                    </span>
                  ) : null}
                </div>
                <h3 className="text-sm font-bold text-white tracking-tight">{exp.role}</h3>
                <div className="text-xs text-white/70 font-medium">{exp.company}</div>
                <p className="text-sm text-white/70 leading-relaxed pt-0.5">{exp.description}</p>

                {isCampusAmbassador && (
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setActivePhoto(CERTIFICATE)}
                    className="mt-3 w-full text-left p-2.5 rounded-2xl bg-white/[0.02] border border-white/[0.08] flex items-center gap-3 cursor-pointer hover:border-white/20"
                  >
                    <div className="relative w-14 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-black border border-white/10">
                      <Image
                        src="/campus ambassador certificate.png"
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-white">Official MeitY Certificate</div>
                      <div className="text-xs text-white/70 flex items-center gap-1 font-mono">
                        <span>Tap to view certificate</span>
                        <ArrowUpRight className="w-2.5 h-2.5" />
                      </div>
                    </div>
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* ──────────────────────────────────────────────────────────────────────────
          APPLE-STYLE ABOUT SECTION (Interactive Focus Accordions)
      ────────────────────────────────────────────────────────────────────────── */}
      <motion.section
        id="about"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="px-4 py-8 max-w-md mx-auto space-y-4 scroll-mt-20"
      >
        <div className="flex items-center gap-2 text-white/70">
          <span className="h-px w-5 bg-white/20" />
          <h2 className="text-xs font-mono font-medium uppercase tracking-wider">About Me</h2>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-2xl xs:text-3xl font-bold tracking-tight text-white leading-snug">
            I turn ideas into products. <br />
            <span className="text-white/70">Fast, thoughtful, and built to scale.</span>
          </h3>

          <p className="text-sm text-white/70 leading-relaxed font-normal">
            Whether it’s designing slick web apps, training AI models, or building on-chain systems — I love solving
            hard problems and shipping things people actually enjoy using.
          </p>
        </div>

        {/* Interactive Tap-to-Expand Focus Areas */}
        <motion.div
          {...cardReveal()}
          className="rounded-3xl bg-white/[0.03] border border-white/[0.08] divide-y divide-white/[0.06] overflow-hidden shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]"
        >
          {FOCUS_AREAS.map((area) => {
            const isOpen = expandedFocus === area.id;
            return (
              <div key={area.id} className="transition-colors hover:bg-white/[0.02]">
                <button
                  type="button"
                  onClick={() => setExpandedFocus(isOpen ? null : area.id)}
                  className="w-full p-3.5 flex items-center justify-between gap-2 text-left active:bg-white/[0.04] transition-colors"
                  aria-expanded={isOpen}
                >
                  <div className="min-w-0 pr-2">
                    <span className="text-xs font-semibold text-white block">{area.title}</span>
                    <span className="text-xs text-white/70 block">{area.subtitle}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="hidden min-[430px]:inline text-xs font-mono text-white/70 bg-white/[0.05] px-2.5 py-1 rounded-full border border-white/[0.06]">
                      {area.badge}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.25 }}
                      className="text-white/70"
                    >
                      <ChevronDown className="w-3.5 h-3.5" />
                    </motion.span>
                  </div>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-3.5 pb-3.5 pt-0.5 text-sm text-white/70 leading-relaxed">
                        {area.detail}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </motion.div>

        <div className="p-4 rounded-3xl bg-white/[0.02] border border-white/[0.06] space-y-1">
          <h3 className="text-xs font-mono uppercase tracking-wider text-white/70 font-semibold">Core Philosophy</h3>
          <p className="text-sm text-white/75 leading-relaxed">
            Code should be clean, fast, and helpful. No buzzwords, no unnecessary complexity.
          </p>
        </div>
      </motion.section>

      <Testimonials />

      {/* ──────────────────────────────────────────────────────────────────────────
          APPLE-STYLE ACTION CARD (Frictionless Contact)
      ────────────────────────────────────────────────────────────────────────── */}
      <motion.section
        id="contact"
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="px-4 py-8 max-w-md mx-auto scroll-mt-20"
      >
        <motion.div {...cardReveal()} className="rounded-3xl bg-gradient-to-b from-white/[0.05] to-white/[0.02] border border-white/[0.1] p-6 space-y-5 shadow-xl text-center">
          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mx-auto text-white">
            <Mail className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-2xl font-extrabold text-white tracking-tight">Let&apos;s build together.</h2>
            <p className="text-sm text-white/70 leading-relaxed max-w-xs mx-auto">
              I&apos;m always open to talking about new projects, engineering roles, or interesting ideas.
            </p>
          </div>

          <motion.button
            type="button"
            onClick={handleCopyEmail}
            whileTap={{ scale: 0.97 }}
            className="w-full py-3 px-4 rounded-2xl bg-black/60 border border-white/[0.12] hover:border-white/30 text-white flex items-center justify-between group transition-colors"
          >
            <div className="flex items-center gap-2 text-left min-w-0">
              <Mail className="w-4 h-4 text-white/70 flex-shrink-0" />
              <span className="text-xs font-mono break-all">{PORTFOLIO_DATA.personal.email}</span>
            </div>
            <div className="flex items-center gap-1 text-xs font-mono text-white/70 flex-shrink-0 ml-2">
              {emailCopied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                  <span className="hidden xs:inline text-white/70">Copy</span>
                </>
              )}
            </div>
          </motion.button>

          <motion.a
            whileTap={{ scale: 0.96 }}
            href={`mailto:${PORTFOLIO_DATA.personal.email}?subject=Hello%20from%20Portfolio`}
            className="w-full py-3 px-4 rounded-full bg-white text-black font-semibold text-xs tracking-tight flex items-center justify-center gap-2 hover:bg-white/90 transition-colors shadow-lg"
          >
            <span>Send an Email</span>
            <ArrowUpRight className="w-4 h-4" />
          </motion.a>

          <div className="pt-2 flex items-center justify-center gap-3">
            {[
              { href: PORTFOLIO_DATA.personal.github, label: 'GitHub', Icon: FaGithub },
              { href: PORTFOLIO_DATA.personal.linkedin, label: 'LinkedIn', Icon: FaLinkedin },
              { href: PORTFOLIO_DATA.personal.twitter, label: 'X / Twitter', Icon: FaXTwitter },
              { href: PORTFOLIO_DATA.personal.instagram, label: 'Instagram', Icon: FaInstagram },
            ].map(({ href, label, Icon }) => (
              <motion.a
                key={label}
                whileTap={{ scale: 0.9 }}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/70 hover:text-white hover:bg-white/[0.12] transition-colors"
                aria-label={label}
              >
                <Icon className="w-4 h-4" />
              </motion.a>
            ))}
          </div>
        </motion.div>
      </motion.section>

      {/* ──────────────────────────────────────────────────────────────────────────
          MINIMAL FOOTER
      ────────────────────────────────────────────────────────────────────────── */}
      <footer className="pt-6 px-4 max-w-md mx-auto text-center space-y-3">
        <div className="flex items-center justify-between text-xs font-mono text-white/70">
          <span>© 2026 LAKSHAN GANESAN</span>
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={scrollToTop}
            className="flex items-center gap-1 text-white/70 hover:text-white transition-colors"
          >
            <span>BACK TO TOP</span>
            <ArrowUp className="w-3 h-3" />
          </motion.button>
        </div>
        <p className="text-xs font-mono text-white/70">Crafted with Next.js &amp; TypeScript</p>
      </footer>
    </div>
    </MotionConfig>
  );
};

export default MobilePortfolio;
