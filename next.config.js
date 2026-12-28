/** @type {import('next').NextConfig} */
const nextConfig = {
  // Produces a small self-contained server for the Docker image.
  output: 'standalone',
  poweredByHeader: false,
}

export default nextConfig
