import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'assets.wuiltstore.com',
      },
      {
        protocol: 'https',
        hostname: '**.wuiltstore.com',
      },
    ],
  },
};

export default nextConfig;
