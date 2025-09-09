'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import Header from '@/components/header'
import { SearchHero } from '@/components/search-hero'
import { Footer } from '@/components/footer'

export default function LifeInsuranceCalculator() {
  const t = useTranslations('tools.calculators.lifeInsurance')
  const tCommon = useTranslations('tools.common')
  const [annualIncome, setAnnualIncome] = useState('')
  const [debts, setDebts] = useState('')
  const [expenses, setExpenses] = useState('')
  const [years, setYears] = useState('')
  const [results, setResults] = useState<{
    coverageNeeded: number
    premiumEstimate: number
  } | null>(null)

  const calculate = () => {
    const income = parseFloat(annualIncome)
    const debt = parseFloat(debts) || 0
    const expense = parseFloat(expenses)
    const yearsCoverage = parseFloat(years)

    if (income && expense && yearsCoverage) {
      const coverageNeeded = (income * yearsCoverage) + debt - expense
      const premiumEstimate = coverageNeeded * 0.01 // Rough estimate: 1% of coverage
      
      setResults({
        coverageNeeded: Math.max(0, coverageNeeded),
        premiumEstimate
      })
    }
  }

  const reset = () => {
    setAnnualIncome('')
    setDebts('')
    setExpenses('')
    setYears('')
    setResults(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link 
            href="/tools" 
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Tools
          </Link>
          <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
          <p className="text-muted-foreground">{t('description')}</p>
        </div>

      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="text-xl">{t('title')}</CardTitle>
          <CardDescription>{t('description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="annualIncome">{t('inputs.annualIncome')}</Label>
                <Input
                  id="annualIncome"
                  type="number"
                  value={annualIncome}
                  onChange={(e) => setAnnualIncome(e.target.value)}
                  placeholder="12000000"
                />
              </div>
              <div>
                <Label htmlFor="debts">{t('inputs.debts')}</Label>
                <Input
                  id="debts"
                  type="number"
                  value={debts}
                  onChange={(e) => setDebts(e.target.value)}
                  placeholder="2000000"
                />
              </div>
              <div>
                <Label htmlFor="expenses">{t('inputs.expenses')}</Label>
                <Input
                  id="expenses"
                  type="number"
                  value={expenses}
                  onChange={(e) => setExpenses(e.target.value)}
                  placeholder="6000000"
                />
              </div>
              <div>
                <Label htmlFor="years">{t('inputs.years')}</Label>
                <Input
                  id="years"
                  type="number"
                  value={years}
                  onChange={(e) => setYears(e.target.value)}
                  placeholder="10"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Button onClick={calculate} className="flex-1">
                {tCommon('calculate')}
              </Button>
              <Button variant="outline" onClick={reset}>
                {tCommon('reset')}
              </Button>
            </div>

            {results && (
              <div className="mt-6 p-6 bg-red-50 rounded-lg border border-red-200">
                <h3 className="font-semibold mb-4 text-lg">{tCommon('results')}</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-red-200">
                    <span className="text-sm font-medium">{t('results.coverageNeeded')}:</span>
                    <span className="font-bold text-lg">TZS {results.coverageNeeded.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium">{t('results.premiumEstimate')}:</span>
                    <span className="font-bold text-lg text-red-600">TZS {results.premiumEstimate.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      </main>
      
      <Footer />
    </div>
  )
}
