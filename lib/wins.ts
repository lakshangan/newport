export interface Win {
  title: string;
  detail: string;
  photo?: { src: string; alt: string };
}

/**
 * TODO: confirm the exact award. The site used to say both "Winner" and "Finalist". Your resume says
 * "Finalist", and the plaque in sihprize.JPG reads "Appreciate Your Participation in SIH Software
 * Edition Grand Finale 2023", so this says finalist until you confirm something stronger.
 */
export const SIH_TITLE = 'SIH 2023 National Finalist';

export const WINS: Win[] = [
  {
    // TODO: confirm the exact wording. Your resume says "Track Winner – Build on Chain".
    title: 'NIT Calicut Track Winner',
    detail: 'Build On Chain 2024, Kerala’s largest Web3 hackathon',
    photo: {
      src: '/images/buildonchainNITkerala.jpg',
      alt: 'Lakshan and three teammates holding the Build On Chain board at NIT Calicut',
    },
  },
  {
    title: SIH_TITLE,
    detail: 'Smart India Hackathon, Software Edition Grand Finale',
    photo: { src: '/images/sihprize.JPG', alt: 'Lakshan and a teammate holding their Smart India Hackathon 2023 plaques' },
  },
  {
    title: 'International Silambam Bronze Medalist',
    detail: 'Martial arts, International Silambam Championship',
  },
  {
    title: 'MyGov Campus Ambassador',
    detail: 'Ministry of Electronics & IT, Government of India',
    photo: { src: '/campus ambassador certificate.png', alt: 'MyGov Campus Ambassador certificate made out to Lakshan' },
  },
  {
    title: 'Uniswap Hook Incubator Cohort',
    detail: 'Accepted developer, Uniswap v4 hooks',
    photo: { src: '/images/IMG_8355.jpeg', alt: 'Uniswap Hook Incubator acceptance' },
  },
  {
    title: 'Router Protocol Demo Day Pitch',
    detail: 'Beyond Abstraction, Router Protocol x Pivot, Bengaluru',
    photo: { src: '/images/IMG_0400.jpeg', alt: 'Beyond Abstraction demo day in Bengaluru' },
  },
  {
    title: 'Campus Tech Hub Lead',
    detail: 'Runs Web3 and AI workshops for students',
  },
];
