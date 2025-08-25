/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  // Clear any pages directory references
  pageExtensions: ['ts', 'tsx', 'js', 'jsx'],
}

export default nextConfig
