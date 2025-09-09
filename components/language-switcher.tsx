"use client"

import { useLocale, useTranslations } from 'next-intl'
import { useRouter, usePathname } from '@/navigation'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Globe } from 'lucide-react'
import { locales, type Locale } from '@/i18n'

export default function LanguageSwitcher() {
  const router = useRouter()
  const pathname = usePathname()
  const t = useTranslations('common')
  
  // Extract locale from pathname since useLocale() is not working correctly
  const locale = pathname.startsWith('/sw/') ? 'sw' : 'en' as Locale

  const handleLanguageChange = (newLocale: string) => {
    // If already on the same locale, do nothing
    if (newLocale === locale) {
      return
    }
    
    // Get the current pathname from the browser URL to ensure we have the full path
    const currentUrl = window.location.pathname
    const segments = currentUrl.split('/').filter(segment => segment !== '') // Remove empty segments
    
    // Check if the first segment is a locale
    if (segments.length > 0 && locales.includes(segments[0] as Locale)) {
      // Replace the existing locale
      segments[0] = newLocale
    } else {
      // Add the new locale at the beginning
      segments.unshift(newLocale)
    }
    
    const newPath = '/' + segments.join('/')
    
    // Use window.location.href for reliable navigation
    window.location.href = newPath
  }

  const getLanguageLabel = (locale: string) => {
    switch (locale) {
      case 'en':
        return 'English'
      case 'sw':
        return 'Kiswahili'
      default:
        return 'English'
    }
  }

  return (
    <div className="flex items-center space-x-2">
      <Globe className="h-4 w-4 text-gray-600" />
      <Select value={locale} onValueChange={handleLanguageChange}>
        <SelectTrigger className="w-32">
          <SelectValue placeholder={t('loading')} />
        </SelectTrigger>
        <SelectContent className="z-[10001]">
          {locales.map((loc) => (
            <SelectItem key={loc} value={loc}>
              {getLanguageLabel(loc)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
