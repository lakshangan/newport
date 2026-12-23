/** Hero images, shared by the heroes and the preload links in components/HomeClient.tsx so the URLs match. */
export const DESKTOP_PORTRAIT_SRC = '/images/lakshan-hero-wide.png';

export const MOBILE_PORTRAIT = {
  src: '/images/mobherosection.jpg',
  alt: 'Lakshan Ganesan',
  fill: true,
  sizes: '(max-width: 448px) 100vw, 448px',
} as const;
