import type { Metadata } from 'next';
import { HomeClient } from '@/components/HomeClient';
import { PORTFOLIO_DATA } from '@/lib/portfolioData';
import { SITE_DESCRIPTION, SITE_URL } from '@/lib/site';

export const metadata: Metadata = { alternates: { canonical: '/' } };

const { github, linkedin, twitter, instagram } = PORTFOLIO_DATA.personal;

/** Only facts the page itself shows. Location and employer are left out until they are confirmed. */
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: 'Lakshan Ganesan',
  url: SITE_URL,
  image: `${SITE_URL}/icon.png`,
  jobTitle: 'Full Stack Developer',
  description: SITE_DESCRIPTION,
  knowsAbout: ['Full-stack web development', 'Artificial intelligence', 'Web3', 'Smart contracts'],
  sameAs: [github, linkedin, twitter, instagram],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, '\\u003c') }}
      />
      <HomeClient />
    </>
  );
}
