import { notFound } from 'next/navigation'
import { getRequestConfig } from 'next-intl/server'

// Can be imported from a shared config
export const locales = ['en', 'sw'] as const
export const defaultLocale = 'en' as const

export type Locale = (typeof locales)[number]

export function getLocale(pathname: string): Locale {
  const segments = pathname.split('/')
  const locale = segments[1] as Locale
  
  if (locales.includes(locale)) {
    return locale
  }
  
  return defaultLocale
}

export function getPathname(pathname: string, locale: Locale): string {
  const segments = pathname.split('/')
  
  if (locales.includes(segments[1] as Locale)) {
    segments[1] = locale
  } else {
    segments.splice(1, 0, locale)
  }
  
  return segments.join('/')
}

export default getRequestConfig(async ({ locale }) => {
  // If no locale is provided, use the default locale
  if (!locale) {
    locale = defaultLocale
  }
  
  // Validate that the incoming `locale` parameter is valid
  if (!locales.includes(locale as any)) {
    notFound()
  }

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default
  }
})
