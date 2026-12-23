import type { Metadata } from 'next';
import TransmissionHero from '@/components/hero/TransmissionHero';

/** The hero on its own, for trying things out. It repeats the home page, so search engines skip it. */
export const metadata: Metadata = {
  title: 'Transmission | Lakshan Ganesan',
  robots: { index: false },
};

export default function TransmissionPage() {
  return <TransmissionHero />;
}
