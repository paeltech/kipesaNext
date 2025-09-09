'use client'

import { useTranslations } from 'next-intl'
import { useRef, useEffect } from 'react'
import Header from '@/components/header'
import { SearchHero, SearchHeroRef } from '@/components/search-hero'
import { Footer } from '@/components/footer'
import AIFinancialAssistant, { AIFinancialAssistantRef } from '@/components/ai-financial-assistant'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Bot, Brain, Target, Shield, Calculator, TrendingUp } from 'lucide-react'

export default function AIAssistantPage() {
  const t = useTranslations('aiAssistant')
  const aiAssistantRef = useRef<AIFinancialAssistantRef>(null)
  const searchHeroRef = useRef<SearchHeroRef>(null)

  useEffect(() => {
    if (searchHeroRef.current && aiAssistantRef.current) {
      searchHeroRef.current.setAIAssistantRef(aiAssistantRef.current)
    } else {
      // Retry after a short delay
      const timer = setTimeout(() => {
        if (searchHeroRef.current && aiAssistantRef.current) {
          searchHeroRef.current.setAIAssistantRef(aiAssistantRef.current)
        }
      }, 100)
      
      return () => clearTimeout(timer)
    }
  }, [])

  const features = [
    {
      icon: <Brain className="h-6 w-6" />,
      title: "Tanzanian Context",
      description: "Specialized knowledge of local banks, regulations, and financial products"
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: "Personalized Advice",
      description: "Tailored recommendations based on your financial profile and goals"
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Secure & Private",
      description: "Your financial data is protected and never shared with third parties"
    },
    {
      icon: <Calculator className="h-6 w-6" />,
      title: "Interactive Tools",
      description: "Get direct access to relevant calculators and simulators"
    },
    {
      icon: <TrendingUp className="h-6 w-6" />,
      title: "Real-time Updates",
      description: "Current information about interest rates, regulations, and market conditions"
    }
  ]

  const exampleQuestions = [
    "How can I start investing in Tanzania?",
    "What's the best way to save for a house?",
    "Should I get life insurance?",
    "How much should I save for retirement?",
    "What are the current interest rates for savings?",
    "How do I calculate my income tax?",
    "What's the difference between M-Pesa and bank accounts?",
    "How can I build an emergency fund?"
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero ref={searchHeroRef} />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">AI Financial Assistant</h1>
          <p className="text-muted-foreground text-lg">
            Get personalized financial advice tailored to the Tanzanian context
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Sidebar */}
          <div className="space-y-6">
           {/* Example Questions */}
           <Card>
              <CardHeader>
                <CardTitle className="text-lg">Try These Questions</CardTitle>
                <CardDescription>
                  Click on any question to get started
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {exampleQuestions.map((question, index) => (
                    <button
                      key={index}
                      className="w-full text-left p-3 rounded-lg border hover:bg-muted transition-colors text-sm"
                      onClick={() => {
                        aiAssistantRef.current?.setInputValue(question)
                      }}
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
           {/* Chat Interface */}
           <div className="lg:col-span-2">
             <AIFinancialAssistant ref={aiAssistantRef} />
           </div>
        </div>
    
      </main>
      
      <Footer />
    </div>
  )
}
