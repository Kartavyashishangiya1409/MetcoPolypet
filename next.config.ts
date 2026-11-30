import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Hostinger Single hosting serves plain files, so export a fully static site.
  output: 'export',
  trailingSlash: true,
  reactStrictMode: true,
  poweredByHeader: false,
  // Preform images are pre-encoded AVIF/WebP (scripts/render-preforms.mjs).
  images: { unoptimized: true },
  // Lets a verification build run beside `next dev` without clobbering .next/.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  sassOptions: { includePaths: [path.join(process.cwd(), 'styles')] },
  // inlineCss removes the render-blocking stylesheet round trip (CSS is ~36 KB, ~7 KB gzipped).
  experimental: { optimizePackageImports: ['gsap'], inlineCss: true },
};

export default nextConfig;
