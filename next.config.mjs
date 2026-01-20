/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  images: {
    unoptimized: true,
  },
  // Optimize webpack for deployment stability
  webpack: (config, { buildId, dev, isServer, defaultLoaders, webpack }) => {
    // Reduce webpack parallel processing to avoid Jest worker conflicts
    if (!dev) {
      config.parallelism = 1;
      config.optimization = {
        ...config.optimization,
        minimize: true,
      };
    }
    
    // Handle pdf.js worker as asset
    config.module.rules.push({
      test: /pdf\.worker(\.min)?\.(m?js)$/,
      type: 'asset/resource',
      generator: {
        filename: 'static/worker/[hash][ext][query]'
      }
    });
    
    return config;
  },
  // Allow all hosts for Replit proxy environment
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
        ],
      },
    ];
  },
  // Configure for development in Replit
  experimental: {
    allowedRevalidateHeaderKeys: [],
    // Reduce memory usage during builds
    webpackBuildWorker: false,
  },
  // Output configuration for deployment
  // Remove standalone mode to prevent hardcoded IP binding issues
}

export default nextConfig