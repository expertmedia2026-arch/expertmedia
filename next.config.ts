import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  async redirects() {
    return [
      // Old product-lines API path
      { source: '/api/product-lines', destination: '/api/products', permanent: true },
      { source: '/api/product-lines/:id', destination: '/api/products/:id', permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      // Cloudflare R2 public bucket / custom domain
      { protocol: 'https', hostname: '**.r2.dev' },
      { protocol: 'https', hostname: '**.r2.cloudflarestorage.com' },
      // Allow any HTTPS host (custom R2 domains, CDNs)
      { protocol: 'https', hostname: '**' },
    ],
  },
};

export default nextConfig;
