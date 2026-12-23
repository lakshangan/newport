import React from 'react';
import { DepthCard, TONES, type Tone } from '@/components/ui/DepthCard';
import { cn } from '@/lib/utils';

const CRAFT = [
  {
    num: '01',
    title: 'Full-stack',
    line: 'Fast, scalable web apps from frontend to database.',
    skills: ['Next.js 15', 'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
  },
  {
    num: '02',
    title: 'AI tools',
    line: 'Claude + MCP automation, competitor research, avatar video & multi-platform workflows.',
    skills: ['Claude + MCP Connectors', 'Social & Video Automation', 'Gemini & OpenAI API', 'LangChain & Agents', 'Cursor & Vector RAG'],
  },
  {
    num: '03',
    title: 'Web3 & EVM',
    line: 'Audited smart contracts, DeFi vaults, and on-chain protocols.',
    skills: ['Solidity', 'Foundry', 'Uniswap v4 Hooks', 'Hardhat', 'Ethers.js'],
  },
  {
    num: '04',
    title: '3D & Motion',
    line: 'Immersive 60fps web graphics, GLSL shaders, and tactile motion.',
    skills: ['Three.js', 'React Three Fiber', 'GLSL Shaders', 'GSAP Motion', 'WebGL'],
  },
];

const CRAFT_TONES: Tone[] = ['dark', 'light', 'dark', 'accent'];

export const TechStackSection: React.FC = () => (
  <section className="bg-[#080808] px-6 py-24 text-[#E8E5DF] lg:px-12">
    <div className="mx-auto max-w-7xl">
      <div className="flex items-end justify-between gap-10">
        <h2 className="font-display uppercase leading-[0.86] text-[clamp(64px,10vw,150px)] text-[#F2EFE9]">
          Tech <span className="font-serif italic normal-case tracking-[-0.03em] text-[#E06D43] text-[0.92em]">stack</span>
        </h2>
        <p className="max-w-[34ch] pb-2 text-[15px] leading-relaxed text-white/70">
          The core technologies, frameworks, and modern AI tools I use to engineer fast, resilient software.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-2 gap-5 xl:grid-cols-4">
        {CRAFT.map((c, i) => {
          const t = TONES[CRAFT_TONES[i]];
          return (
            <DepthCard key={c.num} tone={CRAFT_TONES[i]} className="flex flex-col justify-between gap-8 p-7">
              <div className="space-y-3">
                <h3 className="font-display uppercase text-[64px] leading-[0.88]">{c.title}</h3>
                <p className={cn('font-serif italic text-[17px] leading-snug', t.muted)}>{c.line}</p>
              </div>
              <ul>
                {c.skills.map((s) => (
                  <li key={s} className={cn('border-t py-2 font-mono text-[13px]', t.rule, t.muted)}>
                    {s}
                  </li>
                ))}
              </ul>
            </DepthCard>
          );
        })}
      </div>
    </div>
  </section>
);
