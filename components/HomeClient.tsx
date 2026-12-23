'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { getImageProps } from 'next/image';
import Lenis from 'lenis';
import { MotionConfig } from 'framer-motion';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { DeveloperDecorations } from '@/components/ui/DeveloperDecorations';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { Navbar } from '@/components/navigation/Navbar';
import { TextRevealByWord } from '@/components/ui/text-reveal';
import ScrollAnimation from '@/components/ui/you-can-scroll';
import { onHeroSettled } from '@/lib/heroReveal';
import { HeroStatic } from '@/components/hero/HeroParts';
import { DESKTOP_PORTRAIT_SRC, MOBILE_PORTRAIT } from '@/lib/heroImages';
// Not dynamic: a lazy boundary would throw away its server HTML when isMobile changes mid-hydration
import { MobilePortfolio } from '@/components/mobile/MobilePortfolio';
import { Testimonials } from '@/components/testimonials/Testimonials';
import { ClickSpark } from '@/components/ui/ClickSpark';

// Desktop only. Until it loads, the server-rendered hero stays in place.
const HeroSection = dynamic(
  () => import('@/components/hero/HeroSection').then((m) => m.HeroSection),
  { ssr: false, loading: () => <HeroStatic /> }
);
const WorkStorySection = dynamic(
  () => import('@/components/work/WorkStorySection').then((m) => m.WorkStorySection)
);
const TechStackSection = dynamic(
  () => import('@/components/about/TechStackSection').then((m) => m.TechStackSection)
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

/**
 * Two layouts share this page. The server doesn't know the screen size, so it sends the phone page
 * and the desktop hero and CSS shows the right one; after hydration only the matching one is kept.
 */
export function HomeClient() {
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
      smoothWheel: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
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

    const handleResize = () => {
      cancelAnimationFrame(rafRefresh);
      rafRefresh = requestAnimationFrame(() => measure(false));
    };
    // Sections arrive in their own chunks and change the page's height as they do
    let height = 0;
    let settle: ReturnType<typeof setTimeout>;
    const growth = new ResizeObserver(() => {
      const next = document.documentElement.scrollHeight;
      if (Math.abs(next - height) < 2) return;
      height = next;
      clearTimeout(settle);
      settle = setTimeout(() => measure(true), 250);
    });
    growth.observe(document.body);
    window.addEventListener('resize', handleResize);
    const offSettled = onHeroSettled(() => measure(true));

    return () => {
      cancelAnimationFrame(rafRefresh);
      clearTimeout(settle);
      growth.disconnect();
      offSettled();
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

      {/* ──────────────────────────────────────────────────────────────────────────
          1. DEDICATED MINIMAL MOBILE VIEW (Visible strictly on screens < 768px)
          Inspired by pareekshithpalat.vercel.app with our custom theme & brand
      ────────────────────────────────────────────────────────────────────────── */}
      {isMobile !== false && (
        <div className="md:hidden">
          <MobilePortfolio />
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────────────────
          2. FULL FEATURED DESKTOP VIEW (Visible strictly on screens >= 768px)
          Preserves 100% of all existing 3D scenes, GSAP animations & layout
      ────────────────────────────────────────────────────────────────────────── */}
      {isMobile === null && (
        <div className="hidden md:block">
          <HeroStatic />
        </div>
      )}
      {isMobile === false && (
        <div>
        <MotionConfig reducedMotion="user">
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

          {/* Projects, then wins: one horizontal strip */}
          <WorkStorySection />

          {/* Wins, continued: the numbers and the photo archive */}
          <AchievementsShowcaseSection />
          <TechTicker />

          <ExperienceSection />

          <div id="about">
            <TextRevealByWord text="<\ I build software, design systems, and turn ideas into products. I work across web, blockchain, AI, and interactive technology, constantly exploring new tools, solving complex problems. >" />
            <ScrollAnimation />
            <TechStackSection />
          </div>

          <Testimonials />

          {/* Interactive Cryptographic Decrypt Challenge */}
          <DecryptChallengeSection />

          {/* Dramatic Contact CTA */}
          <ContactSection />

          {/* Minimal Footer */}
          <Footer />
        </ClickSpark>
        </MotionConfig>
        </div>
      )}
    </main>
  );
}
