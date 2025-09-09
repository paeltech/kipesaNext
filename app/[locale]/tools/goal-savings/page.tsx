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

export default function GoalSavingsCalculator() {
  const t = useTranslations('tools.calculators.goalSavings')
  const tCommon = useTranslations('tools.common')
  const [goalAmount, setGoalAmount] = useState('')
  const [currentSavings, setCurrentSavings] = useState('')
  const [timeframe, setTimeframe] = useState('')
  const [rate, setRate] = useState('')
  const [results, setResults] = useState<{
    monthlyAmount: number
    totalContribution: number
    interestEarned: number
  } | null>(null)

  const calculate = () => {
    const goal = parseFloat(goalAmount)
    const current = parseFloat(currentSavings) || 0
    const months = parseFloat(timeframe)
    const r = parseFloat(rate) / 100

    if (goal && months && r) {
      const remaining = goal - current
      const monthlyRate = r / 12
      const monthlyAmount = remaining * (monthlyRate / ((1 + monthlyRate) ** months - 1))
      const totalContribution = monthlyAmount * months
      const interestEarned = totalContribution - remaining
      
      setResults({
        monthlyAmount,
        totalContribution,
        interestEarned
      })
    }
  }

  const reset = () => {
    setGoalAmount('')
    setCurrentSavings('')
    setTimeframe('')
    setRate('')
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
                <Label htmlFor="goalAmount">{t('inputs.goalAmount')}</Label>
                <Input
                  id="goalAmount"
                  type="number"
                  value={goalAmount}
                  onChange={(e) => setGoalAmount(e.target.value)}
                  placeholder="1000000"
                />
              </div>
              <div>
                <Label htmlFor="currentSavings">{t('inputs.currentSavings')}</Label>
                <Input
                  id="currentSavings"
                  type="number"
                  value={currentSavings}
                  onChange={(e) => setCurrentSavings(e.target.value)}
                  placeholder="100000"
                />
              </div>
              <div>
                <Label htmlFor="timeframe">{t('inputs.timeframe')}</Label>
                <Input
                  id="timeframe"
                  type="number"
                  value={timeframe}
                  onChange={(e) => setTimeframe(e.target.value)}
                  placeholder="24"
                />
              </div>
              <div>
                <Label htmlFor="rate">{t('inputs.rate')}</Label>
                <Input
                  id="rate"
                  type="number"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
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
              <div className="mt-6 p-6 bg-purple-50 rounded-lg border border-purple-200">
                <h3 className="font-semibold mb-4 text-lg">{tCommon('results')}</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-purple-200">
                    <span className="text-sm font-medium">{t('results.monthlyAmount')}:</span>
                    <span className="font-bold text-lg">TZS {results.monthlyAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-purple-200">
                    <span className="text-sm font-medium">{t('results.totalContribution')}:</span>
                    <span className="font-bold text-lg">TZS {results.totalContribution.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium">{t('results.interestEarned')}:</span>
                    <span className="font-bold text-lg text-green-600">TZS {results.interestEarned.toLocaleString()}</span>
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
