'use client';

import React, { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import { DeveloperDecorations } from '@/components/ui/DeveloperDecorations';
import { CustomCursor } from '@/components/ui/CustomCursor';
import { Navbar } from '@/components/navigation/Navbar';
import { HeroSection } from '@/components/hero/HeroSection';
import { TextRevealByWord } from '@/components/ui/text-reveal';
import ScrollAnimation from '@/components/ui/you-can-scroll';
import { FlowAboutStorySection } from '@/components/about/FlowAboutStorySection';
import { AchievementsShowcaseSection } from '@/components/sections/AchievementsShowcaseSection';
import { ExperienceSection } from '@/components/experience/ExperienceSection';
import { TechTicker } from '@/components/tech/TechTicker';
import { DecryptChallengeSection } from '@/components/cipher/DecryptChallengeSection';
import { ContactSection } from '@/components/contact/ContactSection';
import { Footer } from '@/components/footer/Footer';

import { Preloader } from '@/components/ui/Preloader';
import { MobilePortfolio } from '@/components/mobile/MobilePortfolio';
import { ClickSpark } from '@/components/ui/ClickSpark';

export default function Home() {
  useEffect(() => {
    // Only initialize desktop Lenis smooth scroll and ScrollTrigger if desktop viewport
    const isMobile = window.innerWidth < 768;
    if (isMobile) {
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
    const refreshScrollMetrics = () => {
      // Avoid calculating metrics while preloader has overflow: hidden locked
      if (typeof document !== 'undefined' && document.body.style.overflow === 'hidden') {
        return;
      }
      cancelAnimationFrame(rafRefresh);
      rafRefresh = requestAnimationFrame(() => {
        try {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
          if ((window as any).__lenis) {
            (window as any).__lenis.resize();
          }
        } catch {
          // Ignore transient DOM reconciliation races during dynamic hydration
        }
      });
    };

    // Staggered refreshes to catch DOM readiness and Preloader completion
    const t1 = setTimeout(refreshScrollMetrics, 500);
    const t2 = setTimeout(refreshScrollMetrics, 1200);
    const t3 = setTimeout(refreshScrollMetrics, 2200);
    const t4 = setTimeout(refreshScrollMetrics, 3400);

    const handlePortfolioLoaded = () => {
      refreshScrollMetrics();
    };
    window.addEventListener('portfolio-loaded', handlePortfolioLoaded);

    const handleResize = () => {
      refreshScrollMetrics();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafRefresh);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      window.removeEventListener('portfolio-loaded', handlePortfolioLoaded);
      window.removeEventListener('resize', handleResize);
      gsap.ticker.remove(updateLenis);
      delete (window as any).__lenis;
      lenis.destroy();
    };
  }, []);

  return (
    <main className="relative min-h-screen bg-[#080808] text-[#E8E5DF] overflow-x-clip">
      {/* ──────────────────────────────────────────────────────────────────────────
          1. DEDICATED MINIMAL MOBILE VIEW (Visible strictly on screens < 768px)
          Inspired by pareekshithpalat.vercel.app with our custom theme & brand
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="block md:hidden">
        <MobilePortfolio />
      </div>

      {/* ──────────────────────────────────────────────────────────────────────────
          2. FULL FEATURED DESKTOP VIEW (Visible strictly on screens >= 768px)
          Preserves 100% of all existing 3D scenes, GSAP animations & layout
      ────────────────────────────────────────────────────────────────────────── */}
      <div className="hidden md:block">
        <ClickSpark
          sparkColor={['#FFA266', '#E88053', '#FFFFFF', '#C75B32']}
          sparkSize={10}
          sparkRadius={26}
          sparkCount={7}
          duration={400}
        >
          {/* Developer Terminal Preloader */}
          <Preloader />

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
    </main>
  );
}
