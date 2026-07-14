import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Cache 3D models immutably — they're large and don't change between deploys
        source: '/models/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },

  // Allow large static assets (GLB files) to be served from /public
  // Vercel automatically serves /public files as static assets
  experimental: {
    // Silence warning about large page data when preloading GLB path
  },

  webpack(config) {
    // Treat .glb files as static asset URLs
    config.module.rules.push({
      test: /\.(glb|gltf)$/,
      type: 'asset/resource',
    });
    return config;
  },
};

export default nextConfig;
