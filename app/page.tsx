'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { getImageProps } from 'next/image';
import Lenis from 'lenis';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { DeveloperDecorations } from '@/components/ui/DeveloperDecorations';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { Navbar } from '@/components/navigation/Navbar';
import { TextRevealByWord } from '@/components/ui/text-reveal';
import ScrollAnimation from '@/components/ui/you-can-scroll';
import { Preloader } from '@/components/ui/Preloader';
import { onHeroSettled } from '@/lib/heroReveal';
import { DESKTOP_PORTRAIT_SRC, MOBILE_PORTRAIT } from '@/lib/heroImages';
import { ClickSpark } from '@/components/ui/ClickSpark';

const MobilePortfolio = dynamic(
  () => import('@/components/mobile/MobilePortfolio').then((m) => m.MobilePortfolio),
  { ssr: false }
);
// Loaded on demand so phones never download three.js. The placeholder keeps the hero's height.
const HeroSection = dynamic(
  () => import('@/components/hero/HeroSection').then((m) => m.HeroSection),
  { ssr: false, loading: () => <div className="h-[240vh] bg-[#080808]" /> }
);
const FlowAboutStorySection = dynamic(
  () => import('@/components/about/FlowAboutStorySection').then((m) => m.FlowAboutStorySection)
);
const AchievementsShowcaseSection = dynamic(
  () => import('@/components/sections/AchievementsShowcaseSection').then((m) => m.AchievementsShowcaseSection)
);
const ExperienceSection = dynamic(
  () => import('@/components/experience/ExperienceSection').then((m) => m.ExperienceSection)
);
const TechTicker = dynamic(
  () => import('@/components/tech/TechTicker').then((m) => m.TechTicker)
);
const DecryptChallengeSection = dynamic(
  () => import('@/components/cipher/DecryptChallengeSection').then((m) => m.DecryptChallengeSection)
);
const ContactSection = dynamic(
  () => import('@/components/contact/ContactSection').then((m) => m.ContactSection)
);
const Footer = dynamic(
  () => import('@/components/footer/Footer').then((m) => m.Footer)
);

const mobilePortrait = getImageProps(MOBILE_PORTRAIT).props;

export default function Home() {
  const [isMobile, setIsMobile] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const syncViewport = () => setIsMobile(mq.matches);
    syncViewport();
    mq.addEventListener('change', syncViewport);
    return () => mq.removeEventListener('change', syncViewport);
  }, []);

  useEffect(() => {
    // Only initialize desktop Lenis smooth scroll and ScrollTrigger if desktop viewport
    if (isMobile !== false) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Disable browser automatic scroll restoration so page loads cleanly from top without section offset corruption
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    // Record arrival timestamp for the 5-minute hint reveal timer
    try {
      if (!sessionStorage.getItem('portfolio_stay_start')) {
        sessionStorage.setItem('portfolio_stay_start', String(Date.now()));
      }
    } catch {
      // Ignore storage error
    }

    // Initialize Lenis Smooth Scroll with high-performance linear interpolation (lerp)
    const isTouchOnly = window.matchMedia('(pointer: coarse) and (hover: none)').matches;
    const lenis = new Lenis({
      lerp: isTouchOnly ? 0.12 : 0.085,
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.2,
      syncTouch: false,
      autoRaf: false,
    });

    (window as any).__lenis = lenis;

    // Synchronize Lenis smooth scroll with GSAP ScrollTrigger ticker
    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    let rafRefresh = 0;
    const measure = (safe: boolean) => {
      try {
        ScrollTrigger.sort();
        ScrollTrigger.refresh(safe);
        lenis.resize();
      } catch {
        // Ignore transient DOM reconciliation races during dynamic hydration
      }
    };

    // Measuring the page blocks for ~100ms, so it happens where nobody can see it: once under the
    // preloader's cover, then once the hero intro has landed (safe = waits for scrolling to stop).
    const handlePrepare = () => measure(false);
    const handleLoaded = () => lenis.resize();
    const handleResize = () => {
      cancelAnimationFrame(rafRefresh);
      rafRefresh = requestAnimationFrame(() => measure(false));
    };
    window.addEventListener('portfolio-prepare', handlePrepare);
    window.addEventListener('portfolio-loaded', handleLoaded);
    window.addEventListener('resize', handleResize);
    const offSettled = onHeroSettled(() => measure(true));

    return () => {
      cancelAnimationFrame(rafRefresh);
      offSettled();
      window.removeEventListener('portfolio-prepare', handlePrepare);
      window.removeEventListener('portfolio-loaded', handleLoaded);
      window.removeEventListener('resize', handleResize);
      gsap.ticker.remove(updateLenis);
      delete (window as any).__lenis;
      lenis.destroy();
    };
  }, [isMobile]);

  return (
    <main className="relative min-h-screen bg-[#080808] text-[#E8E5DF] overflow-x-clip">
      {/* Start the hero photo with the HTML instead of after the scripts; each screen size gets its own */}
      <link
        rel="preload"
        as="image"
        media="(max-width: 767px)"
        imageSrcSet={mobilePortrait.srcSet}
        imageSizes={mobilePortrait.sizes}
      />
      <link rel="preload" as="image" media="(min-width: 768px)" href={DESKTOP_PORTRAIT_SRC} crossOrigin="anonymous" />

      {/* Preloader whose aperture opens into the desktop or mobile hero */}
      {isMobile !== null && <Preloader compact={isMobile} />}

      {/* ──────────────────────────────────────────────────────────────────────────
          1. DEDICATED MINIMAL MOBILE VIEW (Visible strictly on screens < 768px)
          Inspired by pareekshithpalat.vercel.app with our custom theme & brand
      ────────────────────────────────────────────────────────────────────────── */}
      {isMobile === true && (
        <div>
          <MobilePortfolio />
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          2. FULL FEATURED DESKTOP VIEW (Visible strictly on screens >= 768px)
          Preserves 100% of all existing 3D scenes, GSAP animations & layout
      ────────────────────────────────────────────────────────────────────────── */}
      {isMobile === false && (
        <div>
        <ClickSpark
          sparkColor={['#FFA266', '#E88053', '#FFFFFF', '#C75B32']}
          sparkSize={10}
          sparkRadius={26}
          sparkCount={7}
          duration={400}
        >
          {/* Subtle Developer Background Ambient Elements */}
          <DeveloperDecorations />

          {/* Custom Subtle Dot Cursor */}
          <CustomCursor />

          {/* Modern Cylinder Floating Navigation */}
          <Navbar />

          {/* Full-Screen Hero Section */}
          <HeroSection />

          {/* Fun & Relatable Word-by-Word Scroll Reveal Manifesto */}
          <TextRevealByWord text="<\ I build software, design systems, and turn ideas into products. I work across web, blockchain, AI, and interactive technology, constantly exploring new tools, solving complex problems. >" />

          {/* Section 01: Creative Passion & Engineering (I Love To Code / Build / Learn / Ship) */}
          <ScrollAnimation />

          {/* Flow Art Story Scroll Showcase (with integrated live BUILD camera zoom transition) */}
          <FlowAboutStorySection />

          {/* Floating Milestone Showcase (25+ Hackathons, 20+ Finalists, Intl Silambam Bronze) */}
          <AchievementsShowcaseSection />

          {/* Professional Experience Timeline */}
          <ExperienceSection />

          {/* Proof of Work & Community Staggered Grid */}
          <TechTicker />

          {/* Interactive Cryptographic Decrypt Challenge */}
          <DecryptChallengeSection />

          {/* Dramatic Contact CTA */}
          <ContactSection />

          {/* Minimal Footer */}
          <Footer />
        </ClickSpark>
        </div>
      )}
    </main>
  );
}
