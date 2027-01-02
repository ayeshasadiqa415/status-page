/** @type {import('next').NextConfig} */
const nextConfig = {
  // Produces a small self-contained server for the Docker image.
  output: 'standalone',
  // Native image tools are left out because the page shows no pictures.
  // Without them the same build runs on both Intel and ARM machines.
  images: { unoptimized: true },
  outputFileTracingExcludes: {
    '/*': ['node_modules/sharp/**', 'node_modules/@img/**'],
    'next-server': ['node_modules/sharp/**', 'node_modules/@img/**'],
  },
  poweredByHeader: false,
}

export default nextConfig
