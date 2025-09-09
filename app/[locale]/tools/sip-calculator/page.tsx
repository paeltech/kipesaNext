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

export default function SIPCalculator() {
  const t = useTranslations('tools.calculators.sipCalculator')
  const tCommon = useTranslations('tools.common')
  const [monthlyAmount, setMonthlyAmount] = useState('')
  const [rate, setRate] = useState('')
  const [time, setTime] = useState('')
  const [results, setResults] = useState<{
    totalInvested: number
    totalValue: number
    gains: number
  } | null>(null)

  const calculate = () => {
    const P = parseFloat(monthlyAmount)
    const r = parseFloat(rate) / 100
    const n = parseFloat(time) * 12

    if (P && r && n) {
      const totalInvested = P * n
      const totalValue = P * (((1 + r/12) ** n - 1) / (r/12))
      const gains = totalValue - totalInvested
      
      setResults({
        totalInvested,
        totalValue,
        gains
      })
    }
  }

  const reset = () => {
    setMonthlyAmount('')
    setRate('')
    setTime('')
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="monthlyAmount">{t('inputs.monthlyAmount')}</Label>
                <Input
                  id="monthlyAmount"
                  type="number"
                  value={monthlyAmount}
                  onChange={(e) => setMonthlyAmount(e.target.value)}
                  placeholder="1000"
                />
              </div>
              <div>
                <Label htmlFor="rate">{t('inputs.rate')}</Label>
                <Input
                  id="rate"
                  type="number"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  placeholder="12"
                />
              </div>
              <div>
                <Label htmlFor="time">{t('inputs.time')}</Label>
                <Input
                  id="time"
                  type="number"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="5"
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
              <div className="mt-6 p-6 bg-green-50 rounded-lg border border-green-200">
                <h3 className="font-semibold mb-4 text-lg">{tCommon('results')}</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-green-200">
                    <span className="text-sm font-medium">{t('results.totalInvested')}:</span>
                    <span className="font-bold text-lg">TZS {results.totalInvested.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-green-200">
                    <span className="text-sm font-medium">{t('results.totalValue')}:</span>
                    <span className="font-bold text-lg">TZS {results.totalValue.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium">{t('results.gains')}:</span>
                    <span className="font-bold text-lg text-green-600">TZS {results.gains.toLocaleString()}</span>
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
