/**
 * Featured projects: the only source for the cards (phone and desktop) and the case study pages.
 *
 * Leave a field out when you have nothing true to put in it. Production hides it; `npm run dev`
 * shows an amber TODO in its place.
 */
export interface CaseStudy {
  role?: string;
  approach?: string[];
  result?: string;
}

export interface Project {
  slug: string;
  title: string;
  kind: string;
  year: string;
  filters: ('WEB3' | 'AI & WEB')[];
  tagline: string;
  tech: string[];
  screenshot?: { src: string; alt: string };
  problem?: string;
  built?: string;
  outcome?: string;
  live?: { href: string; label: string };
  source?: string;
  /** Present = the project has a page at /projects/<slug>. */
  caseStudy?: CaseStudy;
}

export const PROJECTS: Project[] = [
  {
    slug: 'mindspace',
    title: 'MindSpace',
    kind: 'iOS app · In development',
    year: '2026',
    filters: ['AI & WEB'],
    tagline: 'Calm focus, mind-mapping and intentional daily capture.',
    tech: ['Swift / iOS', 'Next.js', 'TypeScript', 'AI'],
    // TODO: stand-in captured from the preview page. Replace with a screenshot of the app itself.
    screenshot: { src: '/projects/mindspace.webp', alt: 'MindSpace preview page showing the iPhone app' },
    problem: 'Note-taking and productivity apps feel noisy and cluttered, and pull people out of deep thinking.',
    built: 'An iOS app, still in active development, with a web page that previews it.',
    // TODO: outcome (e.g. TestFlight users, launch date)
    // It links to a page about the app, not to the finished product
    live: { href: 'https://mindspace-sigma-one.vercel.app/', label: 'Preview' },
    // TODO: source. The old "Source" button went to your GitHub profile, not to a MindSpace repo.
  },
  {
    slug: 'mochi-desktop-pet',
    title: 'Mochi Desktop Pet',
    kind: 'Desktop app',
    year: '2025',
    filters: ['AI & WEB'],
    tagline: 'A desktop companion that knows which app you are in and keeps you focused.',
    tech: ['Electron', 'React', 'Three.js', 'TypeScript', 'Vite'],
    // TODO: stand-in captured from the live site. Replace if you have a better one.
    screenshot: { src: '/projects/mochi.webp', alt: 'Mochi website with the desktop pet and its LED face' },
    problem: 'Long solo work sessions are isolating, and lead to screen fatigue and timer burnout.',
    built: 'An offline-first desktop pet with an LED-matrix face, app awareness, Pomodoro timers, tasks and notes.',
    // TODO: outcome (e.g. downloads, users, GitHub stars)
    live: { href: 'https://mochidesktoppet.vercel.app/', label: 'Visit site' },
    source: 'https://github.com/lakshangan/mochi',
    caseStudy: {
      role: 'Full-Stack & Desktop Developer',
      approach: [
        'Two Electron windows: a transparent, click-through one for the floating pet, and a dashboard for timers, tasks, notes and chat.',
        'Privacy by design. Typing is inferred from system idle time and cursor movement; keystrokes are never recorded, and there is no telemetry.',
        'Core features run offline. An external AI model is optional, and its API key is encrypted with the operating system’s own secure storage.',
        'Timers are based on timestamps, so they stay correct after the computer sleeps. Data is written atomically, so a crash can’t corrupt it.',
      ],
      // TODO: result
    },
  },
  {
    slug: 'jayam-website',
    title: 'Jayam Website',
    kind: 'Client site',
    year: '2025',
    filters: ['AI & WEB'],
    tagline: 'Website for Jayam Fashion Institute.',
    tech: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Three.js'],
    // TODO: stand-in captured from the live site. Replace if you have a better one.
    screenshot: { src: '/projects/jayam.webp', alt: 'Jayam Fashion Institute home page' },
    problem: 'Legacy business sites are slow, adapt poorly to phones and offer little interaction.',
    built: 'A responsive site with a 3D sewing machine, a course catalog, contact forms and an admission portal.',
    // TODO: outcome (e.g. enquiries, admissions, client feedback)
    live: { href: 'https://jayamwebsite.vercel.app/', label: 'Visit site' },
    source: 'https://github.com/lakshangan/jayam-website-',
  },
  {
    slug: 'land-vault',
    title: 'Land Vault V2',
    kind: 'Real-world asset protocol',
    year: '2025',
    filters: ['WEB3'],
    tagline: 'Tokenized real estate with fractional ownership.',
    tech: ['Solidity', 'Hardhat', 'Next.js', 'React', 'TypeScript', 'PostgreSQL'],
    // TODO: stand-in captured from the live site. Replace if you have a better one.
    screenshot: { src: '/projects/land-vault.webp', alt: 'Land Vault home page: infrastructure for tokenizing real-world assets' },
    problem: 'High entry costs and poor liquidity keep most people out of real estate investment.',
    built: 'Smart contracts for asset registration, fractional tokens and revenue sharing, plus a web app and API.',
    // TODO: outcome (e.g. deployment address, assets tokenized, test coverage)
    live: { href: 'https://land-vault-v2.vercel.app/', label: 'Visit site' },
    source: 'https://github.com/lakshangan/Land-vault-v2',
    caseStudy: {
      role: 'Full-Stack & Smart Contract Developer',
      approach: [
        'Each asset is an ERC-721 token; its shares are ERC-20 tokens, so a single property can have many owners.',
        'Separate Solidity contracts handle the asset registry, the share token and the vault that distributes revenue.',
        'An Express and PostgreSQL API stores users, holdings, transactions and governance votes. Documents and metadata live on IPFS.',
        'A Next.js site introduces the protocol, and a React app connects to the contracts through Ethers.js.',
      ],
      // TODO: result
    },
  },
];

export const CASE_STUDIES = PROJECTS.filter((p) => p.caseStudy);
export const getCaseStudy = (slug: string) => CASE_STUDIES.find((p) => p.slug === slug);
