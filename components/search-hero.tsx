'use client'

import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useTranslations } from 'next-intl'
import { useState, useRef, forwardRef, useImperativeHandle } from 'react'
import { AIFinancialAssistantRef } from './ai-financial-assistant'

export interface SearchHeroRef {
  setAIAssistantRef: (ref: AIFinancialAssistantRef | null) => void
}

const SearchHero = forwardRef<SearchHeroRef>((props, ref) => {
  const t = useTranslations('common')
  const [searchQuery, setSearchQuery] = useState('')
  const aiAssistantRef = useRef<AIFinancialAssistantRef | null>(null)

  useImperativeHandle(ref, () => ({
    setAIAssistantRef: (ref: AIFinancialAssistantRef | null) => {
      aiAssistantRef.current = ref
    }
  }))

  const handleSearch = () => {
    if (searchQuery.trim()) {
      if (aiAssistantRef.current) {
        // If AI assistant is available, send the message
        aiAssistantRef.current.setInputValue(searchQuery.trim())
        aiAssistantRef.current.sendMessage()
        setSearchQuery('')
      } else {
        // If no AI assistant, just clear the search (or you could add other behavior)
        console.log('Search query:', searchQuery.trim())
        setSearchQuery('')
      }
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSearch()
    }
  }

  return (
    <section className="bg-primary py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="relative">
            <Input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              className="w-full pl-6 pr-14 py-4 text-foreground bg-background border-0 rounded-full shadow-lg focus:ring-2 focus:ring-primary-foreground/20 focus:ring-offset-2 focus:ring-offset-primary placeholder:text-muted-foreground"
            />
            <Button
              size="icon"
              onClick={handleSearch}
              disabled={!searchQuery.trim()}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 h-10 w-10 bg-primary hover:bg-primary/90 rounded-full shadow-sm"
            >
              <Search className="h-4 w-4 text-primary-foreground" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
})

SearchHero.displayName = 'SearchHero'

export { SearchHero }
export default SearchHero
