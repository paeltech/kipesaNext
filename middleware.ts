import createMiddleware from 'next-intl/middleware'
import { locales, defaultLocale } from './i18n'
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Define public routes that don't require authentication
const publicRoutes = [
  '/auth/login',
  '/auth/signup',
  '/auth/forgot-password',
  '/auth/forgot-password-email',
  '/auth/reset-password',
  '/auth/verify-email',
  '/auth/verify-code',
  '/auth/email-sent',
  '/auth/success',
  '/auth/terms',
  '/auth/auth-code-error',
  '/auth/set-default',
  '/auth/callback'
]

// Define auth routes that should redirect to dashboard if user is already logged in
const authRoutes = [
  '/auth/login',
  '/auth/signup',
  '/auth/forgot-password',
  '/auth/forgot-password-email',
  '/auth/reset-password',
  '/auth/verify-email',
  '/auth/verify-code',
  '/auth/email-sent',
  '/auth/success',
  '/auth/terms',
  '/auth/auth-code-error',
  '/auth/set-default'
]

function isPublicRoute(pathname: string): boolean {
  return publicRoutes.some(route => pathname.includes(route))
}

function isAuthRoute(pathname: string): boolean {
  return authRoutes.some(route => pathname.includes(route))
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Handle internationalization first
  const intlMiddleware = createMiddleware({
    locales: locales,
    defaultLocale: defaultLocale,
    localePrefix: 'always',
    localeDetection: false
  })
  
  const intlResponse = intlMiddleware(request)
  
  // Extract locale from pathname
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )
  
  let locale: string = defaultLocale
  if (pathnameHasLocale) {
    const segments = pathname.split('/')
    locale = segments[1] as string
  }
  
  // Remove locale from pathname for route checking
  const pathnameWithoutLocale = pathnameHasLocale 
    ? pathname.replace(`/${locale}`, '') || '/'
    : pathname
  
  // Skip authentication check for public routes
  if (isPublicRoute(pathnameWithoutLocale)) {
    return intlResponse
  }
  
  // Skip authentication check for static files and API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/_vercel') ||
    pathname.startsWith('/static') ||
    pathname.startsWith('/fonts') ||
    pathname.startsWith('/images') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico' ||
    pathname === '/robots.txt' ||
    pathname === '/sitemap.xml'
  ) {
    return intlResponse
  }
  
  try {
    // Create Supabase client
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return request.cookies.get(name)?.value
          },
          set(name: string, value: string, options: any) {
            // This will be handled by the response
          },
          remove(name: string, options: any) {
            // This will be handled by the response
          },
        },
      }
    )
    
    // Check if user is authenticated
    const { data: { session } } = await supabase.auth.getSession()
    
    // If user is not authenticated, redirect to login
    if (!session) {
      const loginUrl = new URL(`/${locale}/auth/login`, request.url)
      loginUrl.searchParams.set('redirectTo', pathname)
      return NextResponse.redirect(loginUrl)
    }
    
    // If user is authenticated and trying to access auth routes, redirect to dashboard
    if (isAuthRoute(pathnameWithoutLocale)) {
      const dashboardUrl = new URL(`/${locale}`, request.url)
      return NextResponse.redirect(dashboardUrl)
    }
    
    // User is authenticated and accessing protected route, continue
    return intlResponse
    
  } catch (error) {
    console.error('Middleware error:', error)
    // If there's an error, redirect to login to be safe
    const loginUrl = new URL(`/${locale}/auth/login`, request.url)
    return NextResponse.redirect(loginUrl)
  }
}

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
