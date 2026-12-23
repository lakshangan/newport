import React from 'react';
import { TESTIMONIALS } from '@/lib/testimonials';

/** Renders nothing until lib/testimonials.ts has at least one real quote. */
export const Testimonials: React.FC = () => {
  if (TESTIMONIALS.length === 0) return null;
  return (
    <section aria-labelledby="testimonials-title" className="bg-[#080808] px-4 py-12 md:px-10 md:py-24">
      <div className="mx-auto max-w-md md:max-w-6xl">
        <h2 id="testimonials-title" className="font-display text-4xl uppercase text-white md:text-7xl">
          What people say
        </h2>
        <div className="mt-6 grid gap-4 md:mt-10 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="flex flex-col justify-between gap-6 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
              <blockquote className="text-base leading-relaxed text-white/85">“{t.quote}”</blockquote>
              <figcaption>
                <span className="block font-semibold text-white">{t.name}</span>
                <span className="font-mono text-xs text-white/70">{t.role}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};
