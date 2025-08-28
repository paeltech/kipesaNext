import createMiddleware from 'next-intl/middleware'
import { locales, defaultLocale } from './i18n'

export default createMiddleware({
  // A list of all locales that are supported
  locales: locales,
  
  // Used when no locale matches
  defaultLocale: defaultLocale,
  
  // Always show the locale prefix
  localePrefix: 'always',
  
  // Handle locale detection more robustly
  localeDetection: true
})

export const config = {
  // Match all pathnames except for
  // - /api (API routes)
  // - /_next (Next.js internals)
  // - /_vercel (Vercel internals)
  // - /static (static files)
  // - /fonts (font files)
  // - /images (image files)
  // - /favicon.ico, /robots.txt, etc.
  matcher: ['/((?!api|_next|_vercel|static|fonts|images|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|eot)).*)']
}
