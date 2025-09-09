"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ChevronDown, Menu, X, LogIn } from "lucide-react"
import { usePathname } from '@/navigation'
import { Link } from '@/navigation'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useTranslations, useLocale } from 'next-intl'
import LanguageSwitcher from './language-switcher'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const t = useTranslations()
  const pathname = usePathname()
  
  // Extract locale from pathname since useLocale() is not working correctly
  const locale = pathname.startsWith('/sw/') ? 'sw' : 'en'

  useEffect(() => {
    console.log('Header: useEffect running, creating Supabase client...')
    
    try {
      const supabase = createClient()
      console.log('Header: Supabase client created successfully')
      
      // Get initial session
      const getInitialSession = async () => {
        try {
          console.log('Header: Getting initial session...')
          const { data: { session }, error } = await supabase.auth.getSession()
          
          if (error) {
            console.error('Header: Error getting session:', error)
          } else {
            console.log('Header: Initial session:', session)
            setUser(session?.user ?? null)
          }
          setLoading(false)
        } catch (err) {
          console.error('Header: Error in getInitialSession:', err)
          setLoading(false)
        }
      }

      getInitialSession()

      // Listen for auth changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          console.log('Header: Auth state change:', event, session)
          setUser(session?.user ?? null)
          setLoading(false)
        }
      )

      return () => subscription.unsubscribe()
    } catch (err) {
      console.error('Header: Error creating Supabase client:', err)
      setLoading(false)
    }
  }, [])

  const handleSignOut = async () => {
    try {
      const supabase = createClient()
      await supabase.auth.signOut()
      console.log('Header: User signed out successfully')
    } catch (error) {
      console.error('Header: Error signing out:', error)
    }
  }

  const getUserInitials = (user: User) => {
    if (user.user_metadata?.full_name) {
      const names = user.user_metadata.full_name.split(' ')
      if (names.length >= 2) {
        return `${names[0][0]}${names[1][0]}`.toUpperCase()
      }
      return names[0][0].toUpperCase()
    }
    return user.email?.[0].toUpperCase() || 'U'
  }

  console.log('Header: Rendering with user:', user, 'loading:', loading)

  const navItems = [
    { name: t('navigation.home'), href: '/', active: pathname === `/${locale}` || pathname === `/${locale}/` },
    { name: t('navigation.financialAccount'), href: '/financial-account', active: pathname === `/${locale}/financial-account` },
    { name: t('navigation.billCentre'), href: '/bill-centre', active: pathname === `/${locale}/bill-centre` },
    {
      name: t('navigation.budgetCenter'),
      href: '/budget-center',
      active: pathname === `/${locale}/budget-center` || pathname.startsWith(`/${locale}/budget-center/`),
    },
    { name: t('navigation.transactions'), href: '/transactions', active: pathname === `/${locale}/transactions` },
    { name: t('navigation.calendar'), href: '/calendar', active: pathname === `/${locale}/calendar` },
    { name: t('navigation.tools'), href: '/tools', active: pathname === `/${locale}/tools` || pathname.startsWith(`/${locale}/tools/`) },
    { name: t('navigation.aiAssistant'), href: '/ai-assistant', active: pathname === `/${locale}/ai-assistant` },
  ]

  return (
    <header className="bg-background border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href={`/${locale}`} className="transition-opacity hover:opacity-80 flex items-center">
              <Image
                src="/kipesa-logo.svg"
                alt="Kipesa"
                width={120}
                height={32}
                className="h-8 w-auto"
                priority
              />
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  item.active
                    ? "text-primary bg-accent"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                }`}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Right side - Language selector and Profile/Auth */}
          <div className="hidden md:flex items-center space-x-3">
            <LanguageSwitcher />
            
            {!loading && (
              <>
                {user ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                        <Avatar className="h-9 w-9 ring-2 ring-border">
                          <AvatarImage src="/user-profile-illustration.png" />
                          <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                            {getUserInitials(user)}
                          </AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                      <div className="flex items-center justify-start gap-2 p-2">
                        <div className="flex flex-col space-y-1 leading-none">
                          <p className="font-medium">{user.user_metadata?.full_name || 'User'}</p>
                          <p className="w-[200px] truncate text-sm text-muted-foreground">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <DropdownMenuItem asChild>
                        <Link href={`/${locale}/profile`} className="cursor-pointer">
                          {t('common.profile')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href={`/${locale}/settings`} className="cursor-pointer">
                          {t('common.settings')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
                        {t('common.logout')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/${locale}/auth/login`} className="flex items-center gap-2">
                      <LogIn className="h-4 w-4" />
                      {t('common.login')}
                    </Link>
                  </Button>
                )}
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-muted-foreground hover:text-foreground"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-border py-4 bg-background">
            <div className="space-y-1">
              {navItems.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`block px-4 py-3 text-sm font-medium rounded-md mx-2 transition-colors ${
                    item.active
                      ? "text-primary bg-accent"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-border px-2">
              <LanguageSwitcher />
              
              {!loading && (
                <>
                  {user ? (
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8 ring-2 ring-border">
                        <AvatarImage src="/user-profile-illustration.png" />
                        <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-sm">
                          {getUserInitials(user)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col">
                        <p className="text-sm font-medium">{user.user_metadata?.full_name || 'User'}</p>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          onClick={handleSignOut}
                          className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
                        >
                          {t('common.logout')}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/${locale}/auth/login`} className="flex items-center gap-2">
                        <LogIn className="h-4 w-4" />
                        {t('common.login')}
                      </Link>
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
