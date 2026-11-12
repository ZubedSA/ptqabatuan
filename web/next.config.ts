import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'drive.google.com',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/panduan-ppdb.pdf',
        destination: '/ppdb/panduan',
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
