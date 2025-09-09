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

export default function IncomeTaxCalculator() {
  const t = useTranslations('tools.calculators.incomeTax')
  const tCommon = useTranslations('tools.common')
  const [annualIncome, setAnnualIncome] = useState('')
  const [deductions, setDeductions] = useState('')
  const [allowances, setAllowances] = useState('')
  const [results, setResults] = useState<{
    taxableIncome: number
    taxOwed: number
    netIncome: number
  } | null>(null)

  const calculate = () => {
    const income = parseFloat(annualIncome)
    const deduction = parseFloat(deductions) || 0
    const allowance = parseFloat(allowances) || 0

    if (income) {
      let taxableIncome = Math.max(0, income - deduction - allowance)
      let taxOwed = 0
      
      // Tanzania tax brackets (simplified)
      if (taxableIncome > 3600000) {
        taxOwed += (taxableIncome - 3600000) * 0.30
        taxableIncome = 3600000
      }
      if (taxableIncome > 1200000) {
        taxOwed += (taxableIncome - 1200000) * 0.20
        taxableIncome = 1200000
      }
      if (taxableIncome > 0) {
        taxOwed += taxableIncome * 0.10
      }
      
      const netIncome = income - taxOwed
      
      setResults({
        taxableIncome: Math.max(0, income - deduction - allowance),
        taxOwed,
        netIncome
      })
    }
  }

  const reset = () => {
    setAnnualIncome('')
    setDeductions('')
    setAllowances('')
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
                <Label htmlFor="deductions">{t('inputs.deductions')}</Label>
                <Input
                  id="deductions"
                  type="number"
                  value={deductions}
                  onChange={(e) => setDeductions(e.target.value)}
                  placeholder="500000"
                />
              </div>
              <div>
                <Label htmlFor="allowances">{t('inputs.allowances')}</Label>
                <Input
                  id="allowances"
                  type="number"
                  value={allowances}
                  onChange={(e) => setAllowances(e.target.value)}
                  placeholder="200000"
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
              <div className="mt-6 p-6 bg-yellow-50 rounded-lg border border-yellow-200">
                <h3 className="font-semibold mb-4 text-lg">{tCommon('results')}</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-yellow-200">
                    <span className="text-sm font-medium">{t('results.taxableIncome')}:</span>
                    <span className="font-bold text-lg">TZS {results.taxableIncome.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-yellow-200">
                    <span className="text-sm font-medium">{t('results.taxOwed')}:</span>
                    <span className="font-bold text-lg text-red-600">TZS {results.taxOwed.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium">{t('results.netIncome')}:</span>
                    <span className="font-bold text-lg text-green-600">TZS {results.netIncome.toLocaleString()}</span>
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
