"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ChevronDown, Menu, X } from "lucide-react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState("English")
  const pathname = usePathname()

  const navItems = [
    { name: "Dashboard", href: "/", active: pathname === "/" },
    { name: "Financial Account", href: "/financial-account", active: pathname === "/financial-account" },
    { name: "Bill Centre", href: "/bill-centre", active: pathname === "/bill-centre" },
    {
      name: "Budget Center",
      href: "/budget-center",
      active: pathname === "/budget-center" || pathname.startsWith("/budget-center/"),
    },
    { name: "Calendar", href: "/calendar", active: pathname === "/calendar" },
  ]

  const languages = ["English", "Swahili"]

  return (
    <header className="bg-background border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="transition-opacity hover:opacity-80">
              <h1 className="text-2xl font-bold text-primary">Kipesa</h1>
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

          {/* Right side - Language selector and Profile */}
          <div className="hidden md:flex items-center space-x-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                  {selectedLanguage}
                  <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-32">
                {languages.map((language) => (
                  <DropdownMenuItem
                    key={language}
                    onClick={() => setSelectedLanguage(language)}
                    className={selectedLanguage === language ? "bg-accent text-primary font-medium" : ""}
                  >
                    {language}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Avatar className="h-9 w-9 ring-2 ring-border">
              <AvatarImage src="/user-profile-illustration.png" />
              <AvatarFallback className="bg-primary text-primary-foreground font-semibold">HW</AvatarFallback>
            </Avatar>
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
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                    {selectedLanguage}
                    <ChevronDown className="ml-1 h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32">
                  {languages.map((language) => (
                    <DropdownMenuItem
                      key={language}
                      onClick={() => setSelectedLanguage(language)}
                      className={selectedLanguage === language ? "bg-accent text-primary font-medium" : ""}
                    >
                      {language}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Avatar className="h-9 w-9 ring-2 ring-border">
                <AvatarImage src="/user-profile-illustration.png" />
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold">HW</AvatarFallback>
              </Avatar>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
