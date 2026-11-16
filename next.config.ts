import type { NextConfig } from 'next';

// Export statico (spec §2.1): nessuna funzione server, il sito va su qualsiasi hosting.
// trailingSlash produce cartelle con index.html, servite allo stesso modo da tutti gli host statici.
// NOLO_DIST tiene la build degli e2e separata da quella da pubblicare.
const config: NextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { globalNotFound: true },
  ...(process.env.NOLO_DIST ? { distDir: process.env.NOLO_DIST } : {}),
};

export default config;
