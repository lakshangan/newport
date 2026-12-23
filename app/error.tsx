'use client';

import { PORTFOLIO_DATA } from '@/lib/portfolioData';

/** Last resort: if the page itself fails, visitors still get a name and a way to make contact. */
export default function PageError({ reset }: { error: Error; reset: () => void }) {
  const { name, role, email } = PORTFOLIO_DATA.personal;
  const link = 'rounded-full border border-white/25 px-5 py-2.5 hover:border-[#FFA266] transition-colors';
  return (
    <main className="min-h-screen bg-[#080808] text-[#f5f5f7] flex flex-col items-center justify-center gap-5 px-6 text-center">
      <h1 className="font-display text-6xl uppercase">{name}</h1>
      <p className="text-white/75">{role}</p>
      <p className="text-sm text-white/75">Something on this page failed to load. You can still reach me here.</p>
      <div className="flex flex-wrap justify-center gap-3 font-mono text-sm">
        <a className={link} href={`mailto:${email}`}>{email}</a>
        <a className={link} href="/Lakshan_Resume.pdf" download>Resume</a>
        <button type="button" className={link} onClick={reset}>Try again</button>
      </div>
    </main>
  );
}
