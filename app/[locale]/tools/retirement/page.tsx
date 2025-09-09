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

export default function RetirementCalculator() {
  const t = useTranslations('tools.calculators.retirementCalculator')
  const tCommon = useTranslations('tools.common')
  const [currentAge, setCurrentAge] = useState('')
  const [retirementAge, setRetirementAge] = useState('')
  const [currentSavings, setCurrentSavings] = useState('')
  const [monthlyContribution, setMonthlyContribution] = useState('')
  const [expectedReturn, setExpectedReturn] = useState('')
  const [results, setResults] = useState<{
    retirementFund: number
    monthlyIncome: number
    shortfall: number
  } | null>(null)

  const calculate = () => {
    const age = parseFloat(currentAge)
    const retireAge = parseFloat(retirementAge)
    const savings = parseFloat(currentSavings) || 0
    const monthly = parseFloat(monthlyContribution)
    const rate = parseFloat(expectedReturn) / 100

    if (age && retireAge && monthly && rate) {
      const yearsToRetirement = retireAge - age
      const monthsToRetirement = yearsToRetirement * 12
      const monthlyRate = rate / 12
      
      // Future value of current savings
      const futureValueOfSavings = savings * Math.pow(1 + rate, yearsToRetirement)
      
      // Future value of monthly contributions
      const futureValueOfContributions = monthly * (((1 + monthlyRate) ** monthsToRetirement - 1) / monthlyRate)
      
      const retirementFund = futureValueOfSavings + futureValueOfContributions
      const monthlyIncome = retirementFund * (rate / 12) // 4% withdrawal rule simplified
      const targetFund = 30000000 // Target retirement fund (simplified)
      const shortfall = targetFund - retirementFund
      
      setResults({
        retirementFund,
        monthlyIncome,
        shortfall
      })
    }
  }

  const reset = () => {
    setCurrentAge('')
    setRetirementAge('')
    setCurrentSavings('')
    setMonthlyContribution('')
    setExpectedReturn('')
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
                <Label htmlFor="currentAge">{t('inputs.currentAge')}</Label>
                <Input
                  id="currentAge"
                  type="number"
                  value={currentAge}
                  onChange={(e) => setCurrentAge(e.target.value)}
                  placeholder="30"
                />
              </div>
              <div>
                <Label htmlFor="retirementAge">{t('inputs.retirementAge')}</Label>
                <Input
                  id="retirementAge"
                  type="number"
                  value={retirementAge}
                  onChange={(e) => setRetirementAge(e.target.value)}
                  placeholder="65"
                />
              </div>
              <div>
                <Label htmlFor="currentSavings">{t('inputs.currentSavings')}</Label>
                <Input
                  id="currentSavings"
                  type="number"
                  value={currentSavings}
                  onChange={(e) => setCurrentSavings(e.target.value)}
                  placeholder="2000000"
                />
              </div>
              <div>
                <Label htmlFor="monthlyContribution">{t('inputs.monthlyContribution')}</Label>
                <Input
                  id="monthlyContribution"
                  type="number"
                  value={monthlyContribution}
                  onChange={(e) => setMonthlyContribution(e.target.value)}
                  placeholder="100000"
                />
              </div>
              <div className="md:col-span-2">
                <Label htmlFor="expectedReturn">{t('inputs.expectedReturn')}</Label>
                <Input
                  id="expectedReturn"
                  type="number"
                  value={expectedReturn}
                  onChange={(e) => setExpectedReturn(e.target.value)}
                  placeholder="8"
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
              <div className="mt-6 p-6 bg-teal-50 rounded-lg border border-teal-200">
                <h3 className="font-semibold mb-4 text-lg">{tCommon('results')}</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-teal-200">
                    <span className="text-sm font-medium">{t('results.retirementFund')}:</span>
                    <span className="font-bold text-lg">TZS {results.retirementFund.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-teal-200">
                    <span className="text-sm font-medium">{t('results.monthlyIncome')}:</span>
                    <span className="font-bold text-lg text-green-600">TZS {results.monthlyIncome.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium">{t('results.shortfall')}:</span>
                    <span className={`font-bold text-lg ${results.shortfall > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      TZS {Math.abs(results.shortfall).toLocaleString()} {results.shortfall > 0 ? 'Shortfall' : 'Excess'}
                    </span>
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
