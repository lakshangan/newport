'use client';

import React, { useRef } from 'react';
import { cn } from '@/lib/utils';

export type Tone = 'dark' | 'light' | 'accent';

export const TONES: Record<Tone, { card: string; muted: string; faint: string; rule: string; chip: string }> = {
  dark: {
    card: 'bg-[#131211] text-[#F2EFE9] ring-1 ring-inset ring-white/[0.06]',
    muted: 'text-white/70',
    faint: 'text-white/70',
    rule: 'border-white/[0.08]',
    chip: 'bg-white/[0.06] text-white/70',
  },
  light: {
    card: 'bg-[#ECE8E1] text-[#141312]',
    muted: 'text-black/75',
    faint: 'text-black/75',
    rule: 'border-black/[0.1]',
    chip: 'bg-black/[0.07] text-black/70',
  },
  accent: {
    card: 'bg-[#E06D43] text-[#140B07]',
    muted: 'text-black/75',
    faint: 'text-black/75',
    rule: 'border-black/[0.14]',
    chip: 'bg-black/[0.1] text-black/75',
  },
};

/**
 * Card shell. The outer layer receives scroll-driven 3D depth from GSAP (.h-card),
 * the inner layer tilts toward the pointer — kept separate so they never fight.
 */
export const DepthCard: React.FC<{
  id?: string;
  tone?: Tone;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ id, tone = 'dark', className, style, children }) => {
  const innerRef = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = innerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;
    const px = nx - 0.5;
    const py = ny - 0.5;
    el.style.setProperty('--ry', `${px * 8}deg`);
    el.style.setProperty('--rx', `${py * -8}deg`);
    el.style.setProperty('--gx', `${nx * 100}%`);
    el.style.setProperty('--gy', `${ny * 100}%`);
    el.style.setProperty('--glare', '1');
  };
  const onLeave = () => {
    const el = innerRef.current;
    if (!el) return;
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--glare', '0');
  };

  return (
    <div id={id} className="h-skew shrink-0 [perspective:1400px]" style={style}>
      <div className="h-card h-full w-full will-change-transform [transform-style:preserve-3d]">
        <div
          ref={innerRef}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          className={cn(
            'group/card relative h-full w-full overflow-hidden rounded-[28px] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
            'shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] hover:shadow-[0_50px_90px_-30px_rgba(0,0,0,0.9)]',
            '[transform:perspective(900px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))_translateZ(0)]',
            TONES[tone].card,
            className
          )}
        >
          {/* Tactile 3D specular light reflection following pointer tilt */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-[28px] transition-opacity duration-500"
            style={{
              opacity: 'var(--glare, 0)',
              background:
                tone === 'light'
                  ? 'radial-gradient(520px circle at var(--gx, 50%) var(--gy, 50%), rgba(255,255,255,0.45), transparent 60%)'
                  : 'radial-gradient(520px circle at var(--gx, 50%) var(--gy, 50%), rgba(224,109,67,0.12), rgba(255,255,255,0.04) 40%, transparent 65%)',
            }}
          />
          {children}
        </div>
      </div>
    </div>
  );
};
