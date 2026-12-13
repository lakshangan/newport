'use client';

import React, { useEffect, useRef } from 'react';
import { animate, motion, useInView, useReducedMotion, useScroll, useSpring } from 'framer-motion';

const LANDING = { type: 'spring' as const, stiffness: 130, damping: 18, mass: 0.9 };

/**
 * Props for a card that swings up out of the page in 3D as it scrolls into view.
 * `column` tilts neighbours toward each other; -1 left, 1 right, 0 full width.
 * The timing lives inside the target so it never slows down the card's own tap spring.
 */
export const cardReveal = (column: -1 | 0 | 1 = 0, delay = 0) => ({
  initial: { opacity: 0, y: 54, rotateX: 26, rotateY: column * -16, scale: 0.93, transformPerspective: 900 },
  whileInView: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    rotateY: 0,
    scale: 1,
    transformPerspective: 900,
    transition: { ...LANDING, delay, opacity: { duration: 0.35, delay } },
  },
  viewport: { once: true, margin: '0px 0px -8% 0px' },
});

/** Left card first, right card a beat later. */
export const gridReveal = (index: number) => cardReveal(index % 2 ? 1 : -1, index % 2 ? 0.09 : 0);

/** The hero name: letters flip up one after another once `play` is true. */
export const FlipName: React.FC<{ text: string; play: boolean; className?: string }> = ({ text, play, className }) => {
  let index = 0;
  return (
    <h1 aria-label={text} className={className}>
      {text.split(' ').map((word, w) => (
        <React.Fragment key={w}>
          {w > 0 && ' '}
          <span aria-hidden="true" className="inline-block whitespace-nowrap">
            {Array.from(word, (char) => {
              const i = index++;
              return (
                <motion.span
                  key={i}
                  className="inline-block origin-bottom"
                  initial={{ opacity: 0, y: 34, rotateX: -95, transformPerspective: 600 }}
                  animate={play ? { opacity: 1, y: 0, rotateX: 0, transformPerspective: 600 } : undefined}
                  transition={{ ...LANDING, stiffness: 210, delay: i * 0.032 }}
                >
                  {char}
                </motion.span>
              );
            })}
          </span>
        </React.Fragment>
      ))}
    </h1>
  );
};

/** Counts up the first time it is seen. Server and no-motion visitors get the final value. */
export const CountUp: React.FC<{ to: number; suffix?: string }> = ({ to, suffix = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || reduced) return;
    const controls = animate(0, to, {
      duration: 1.3,
      delay: 0.15,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, reduced, suffix, to]);

  return <span ref={ref} className="tabular-nums">{`${to}${suffix}`}</span>;
};

/** An amber line down the left edge of its (relative) parent that draws itself as you scroll. */
export const ScrollRail: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  return (
    <div ref={ref} aria-hidden="true" className="absolute inset-y-0 left-0 w-[2px] pointer-events-none">
      <motion.div
        style={{ scaleY }}
        className="h-full w-full origin-top bg-gradient-to-b from-[#FFA266] via-[#E88053] to-[#C75B32]"
      />
    </div>
  );
};
