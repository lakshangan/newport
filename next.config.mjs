/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false,
  transpilePackages: ['three', '@react-three/fiber', '@react-three/drei', 'gsap', 'lenis'],
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    // Media keeps its file name when it changes, so cache for a day and refresh in the background
    return ['/images/:path*', '/projects/:path*'].map((source) => ({
      source,
      headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }],
    }));
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
