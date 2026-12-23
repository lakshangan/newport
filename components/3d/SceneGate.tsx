'use client';

import React, { useEffect, useRef, useState } from 'react';
import { getGpuTier, prefersReducedMotion, whenIdle } from '@/lib/gpu';
import { onHeroSettled } from '@/lib/heroReveal';

/**
 * React Three Fiber rethrows WebGL failures during render. Without a boundary above it that
 * unmounts the entire page, so every scene must sit inside one of these.
 */
class SceneBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn('[scene] showing the fallback instead', error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export interface SceneState {
  /** On screen, in a visible tab. */
  active: boolean;
  reducedMotion: boolean;
}

interface SceneGateProps {
  className?: string;
  fallback?: React.ReactNode;
  /** How far outside the viewport the scene starts to load. */
  margin?: string;
  decorative?: boolean;
  /** Pass a next/dynamic component here, so three.js is never downloaded when it can't be used. */
  children: (state: SceneState) => React.ReactNode;
}

/** Loads a 3D scene only where it can run and only once it is nearly on screen. */
export const SceneGate: React.FC<SceneGateProps> = ({
  className,
  fallback = null,
  margin = '300px',
  decorative = false,
  children,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let near = false;
    let offSettled = () => {};
    let offIdle = () => {};
    let requested = false;

    const sync = () => {
      setActive(near && !document.hidden);
      if (!near || requested) return;
      requested = true;
      if (getGpuTier() === 'none') return;
      setReducedMotion(prefersReducedMotion());
      // Never compile shaders while the hero is still playing its intro
      offSettled = onHeroSettled(() => {
        offIdle = whenIdle(() => setMounted(true), 600);
      });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        sync();
      },
      { rootMargin: margin },
    );
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      offSettled();
      offIdle();
    };
  }, [margin]);

  return (
    <div ref={ref} className={className} aria-hidden={decorative || undefined}>
      {mounted ? (
        <SceneBoundary fallback={fallback}>{children({ active, reducedMotion })}</SceneBoundary>
      ) : (
        fallback
      )}
    </div>
  );
};
