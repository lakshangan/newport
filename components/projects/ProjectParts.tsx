import React from 'react';
import Image from 'next/image';
import type { Project } from '@/lib/projects';
import { cn } from '@/lib/utils';

const SHOW_TODOS = process.env.NODE_ENV !== 'production';

/** Reminds you, in development only, that something is missing. */
export const Todo: React.FC<{ children: React.ReactNode }> = ({ children }) =>
  SHOW_TODOS ? (
    <span className="inline-block rounded border border-dashed border-amber-400/70 px-2 py-0.5 font-mono text-xs text-amber-300">
      TODO: {children}
    </span>
  ) : null;

/** A labelled fact about a project. Empty ones disappear in production. */
export const ProjectField: React.FC<{ label: string; value?: string; className?: string }> = ({
  label,
  value,
  className,
}) => {
  if (!value && !SHOW_TODOS) return null;
  return (
    <div className={className}>
      <dt className="font-mono text-xs uppercase tracking-wider text-[#FFA266]">{label}</dt>
      <dd className="mt-1 text-[13px] leading-relaxed text-white/75">{value ?? <Todo>{label}</Todo>}</dd>
    </div>
  );
};

export const ProjectFields: React.FC<{ project: Project; className?: string }> = ({ project, className }) => (
  <dl className={className}>
    <ProjectField label="Problem" value={project.problem} />
    <ProjectField label="What I built" value={project.built} />
    <ProjectField label="Outcome" value={project.outcome} />
  </dl>
);

/** Fills its (relative, sized) parent. */
export const ProjectShot: React.FC<{ project: Project; sizes: string; priority?: boolean; className?: string }> = ({
  project,
  sizes,
  priority,
  className,
}) =>
  project.screenshot ? (
    <Image
      src={project.screenshot.src}
      alt={project.screenshot.alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cn('object-cover object-top', className)}
    />
  ) : (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#1b1512] to-[#0b0b0b] font-display text-3xl uppercase text-white/75">
      {SHOW_TODOS ? <Todo>screenshot</Todo> : project.title}
    </div>
  );
