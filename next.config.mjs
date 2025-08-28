import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin('./i18n.ts')

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Remove experimental.appDir as it's no longer needed in Next.js 15+
  output: 'standalone',
  experimental: {
    // Disable prerendering for dynamic routes
    workerThreads: false,
    cpus: 1
  },
  // Disable static generation
  trailingSlash: false,
  generateBuildId: async () => {
    return 'build-' + Date.now()
  }
}

export default withNextIntl(nextConfig)
