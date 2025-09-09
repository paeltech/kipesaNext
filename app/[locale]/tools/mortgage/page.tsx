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

export default function MortgageCalculator() {
  const t = useTranslations('tools.calculators.mortgageCalculator')
  const tCommon = useTranslations('tools.common')
  const [loanAmount, setLoanAmount] = useState('')
  const [interestRate, setInterestRate] = useState('')
  const [loanTerm, setLoanTerm] = useState('')
  const [downPayment, setDownPayment] = useState('')
  const [results, setResults] = useState<{
    monthlyPayment: number
    totalInterest: number
    totalCost: number
  } | null>(null)

  const calculate = () => {
    const principal = parseFloat(loanAmount) - (parseFloat(downPayment) || 0)
    const rate = parseFloat(interestRate) / 100 / 12
    const months = parseFloat(loanTerm) * 12

    if (principal && rate && months) {
      const monthlyPayment = (principal * rate * Math.pow(1 + rate, months)) / (Math.pow(1 + rate, months) - 1)
      const totalInterest = (monthlyPayment * months) - principal
      const totalCost = monthlyPayment * months
      
      setResults({
        monthlyPayment,
        totalInterest,
        totalCost
      })
    }
  }

  const reset = () => {
    setLoanAmount('')
    setInterestRate('')
    setLoanTerm('')
    setDownPayment('')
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
                <Label htmlFor="loanAmount">{t('inputs.loanAmount')}</Label>
                <Input
                  id="loanAmount"
                  type="number"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
                  placeholder="50000000"
                />
              </div>
              <div>
                <Label htmlFor="interestRate">{t('inputs.interestRate')}</Label>
                <Input
                  id="interestRate"
                  type="number"
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value)}
                  placeholder="12"
                />
              </div>
              <div>
                <Label htmlFor="loanTerm">{t('inputs.loanTerm')}</Label>
                <Input
                  id="loanTerm"
                  type="number"
                  value={loanTerm}
                  onChange={(e) => setLoanTerm(e.target.value)}
                  placeholder="20"
                />
              </div>
              <div>
                <Label htmlFor="downPayment">{t('inputs.downPayment')}</Label>
                <Input
                  id="downPayment"
                  type="number"
                  value={downPayment}
                  onChange={(e) => setDownPayment(e.target.value)}
                  placeholder="10000000"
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
              <div className="mt-6 p-6 bg-indigo-50 rounded-lg border border-indigo-200">
                <h3 className="font-semibold mb-4 text-lg">{tCommon('results')}</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-indigo-200">
                    <span className="text-sm font-medium">{t('results.monthlyPayment')}:</span>
                    <span className="font-bold text-lg">TZS {results.monthlyPayment.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-indigo-200">
                    <span className="text-sm font-medium">{t('results.totalInterest')}:</span>
                    <span className="font-bold text-lg text-red-600">TZS {results.totalInterest.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium">{t('results.totalCost')}:</span>
                    <span className="font-bold text-lg">TZS {results.totalCost.toLocaleString()}</span>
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
