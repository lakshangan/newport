import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { ProjectShot, Todo } from '@/components/projects/ProjectParts';
import { CASE_STUDIES, getCaseStudy } from '@/lib/projects';
import { OG_IMAGE, SITE_NAME, TWITTER_CREATOR } from '@/lib/site';

type Props = { params: { slug: string } };

export const dynamicParams = false;
export const generateStaticParams = () => CASE_STUDIES.map(({ slug }) => ({ slug }));

export function generateMetadata({ params }: Props): Metadata {
  const project = getCaseStudy(params.slug);
  if (!project) return {};
  const title = `${project.title} case study | Lakshan Ganesan`;
  const description = project.tagline;
  const url = `/projects/${project.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: SITE_NAME, type: 'article', images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', creator: TWITTER_CREATOR, title, description, images: [OG_IMAGE] },
  };
}

function Section({ title, empty, children }: { title: string; empty?: boolean; children: React.ReactNode }) {
  if (empty && process.env.NODE_ENV === 'production') return null;
  return (
    <section className="grid gap-3 border-t border-white/10 py-8 md:grid-cols-[200px_1fr] md:gap-10">
      <h2 className="font-mono text-sm uppercase tracking-wider text-[#FFA266]">{title}</h2>
      <div className="max-w-2xl text-base leading-relaxed text-white/80">
        {empty ? <Todo>{title}</Todo> : children}
      </div>
    </section>
  );
}

export default function CaseStudyPage({ params }: Props) {
  const project = getCaseStudy(params.slug);
  if (!project?.caseStudy) notFound();
  const { role, approach, result } = project.caseStudy;
  const button =
    'inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors';

  return (
    <main className="min-h-screen bg-[#080808] text-[#f5f5f7]">
      <article className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
        <Link
          href="/#projects"
          className="inline-flex items-center gap-2 rounded-full py-2 font-mono text-sm text-white/75 transition-colors hover:text-[#FFA266]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All projects
        </Link>

        <header className="mt-8 space-y-4">
          <p className="font-mono text-sm text-white/75">
            {project.kind} · {project.year}
          </p>
          <h1 className="font-display text-6xl uppercase leading-[0.9] sm:text-8xl">{project.title}</h1>
          <p className="max-w-2xl text-lg text-white/80">{project.tagline}</p>
        </header>

        <div className="relative my-10 aspect-[16/10] overflow-hidden rounded-3xl border border-white/10 bg-[#0b0b0b]">
          <ProjectShot project={project} sizes="(max-width: 1024px) 100vw, 960px" priority />
        </div>

        <Section title="Problem" empty={!project.problem}>
          {project.problem}
        </Section>
        <Section title="My role" empty={!role}>
          {role}
        </Section>
        <Section title="Approach" empty={!approach?.length}>
          <ul className="list-disc space-y-3 pl-5 marker:text-[#E06D43]">
            {approach?.map((step) => <li key={step}>{step}</li>)}
          </ul>
        </Section>
        <Section title="Tech stack" empty={!project.tech.length}>
          <ul className="flex flex-wrap gap-2">
            {project.tech.map((t) => (
              <li key={t} className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 font-mono text-sm">
                {t}
              </li>
            ))}
          </ul>
        </Section>
        <Section title="Result" empty={!result}>
          {result}
        </Section>
        <Section title="Links" empty={!project.live && !project.source}>
          <div className="flex flex-wrap gap-3">
            {project.live && (
              <a href={project.live.href} target="_blank" rel="noopener noreferrer" className={`${button} bg-white text-black hover:bg-[#FFA266]`}>
                {project.live.label} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {project.source && (
              <a href={project.source} target="_blank" rel="noopener noreferrer" className={`${button} border border-white/25 hover:border-[#FFA266]`}>
                Source <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </Section>
      </article>
    </main>
  );
}
