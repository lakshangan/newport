/** Hero images, shared by the heroes and the preload links in app/page.tsx so the URLs match. */
export const DESKTOP_PORTRAIT_SRC = '/images/lakshan-hero-wide.png';
/** White where the person is. Cut from the photo above, so replace both together. */
export const DESKTOP_PORTRAIT_MASK_SRC = '/images/lakshan-hero-mask.png';

export const MOBILE_PORTRAIT = {
  // mobherosection.jpg at phone size. Sent as is: resizing on the server keeps the first visitor waiting for seconds
  src: '/images/mobherosection.webp',
  alt: 'Lakshan Ganesan',
  fill: true,
  unoptimized: true,
} as const;

/** Cut from MOBILE_PORTRAIT, so replace both together. */
export const MOBILE_PORTRAIT_MASK_SRC = '/images/mobherosection-mask.png';
