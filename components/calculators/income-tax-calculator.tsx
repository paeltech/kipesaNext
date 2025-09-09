'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function IncomeTaxCalculator() {
  const t = useTranslations('tools.calculators.incomeTax')
  const tCommon = useTranslations('tools.common')
  const [annualIncome, setAnnualIncome] = useState('')
  const [results, setResults] = useState<any>(null)

  const calculate = () => {
    const income = parseFloat(annualIncome)

    if (income) {
      let taxableIncome = income
      let totalTax = 0

      // Tanzania tax brackets (2024)
      if (taxableIncome > 3600000) {
        totalTax += (taxableIncome - 3600000) * 0.30
        taxableIncome = 3600000
      }
      if (taxableIncome > 1200000) {
        totalTax += (taxableIncome - 1200000) * 0.20
        taxableIncome = 1200000
      }
      if (taxableIncome > 360000) {
        totalTax += (taxableIncome - 360000) * 0.10
        taxableIncome = 360000
      }

      const netIncome = income - totalTax
      const effectiveRate = (totalTax / income) * 100

      setResults({
        annualIncome: income,
        totalTax: totalTax,
        netIncome: netIncome,
        effectiveRate: effectiveRate
      })
    }
  }

  const reset = () => {
    setAnnualIncome('')
    setResults(null)
  }

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-xl">{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="annualIncome">{t('inputs.annualIncome')}</Label>
              <Input
                id="annualIncome"
                type="number"
                value={annualIncome}
                onChange={(e) => setAnnualIncome(e.target.value)}
                placeholder="2400000"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={calculate} className="flex-1">
                {tCommon('calculate')}
              </Button>
              <Button variant="outline" onClick={reset}>
                {tCommon('reset')}
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {results && (
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <h3 className="font-semibold mb-3">{t('results.title')}</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>{t('results.annualIncome')}:</span>
                      <span className="font-medium">TZS {results.annualIncome.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.totalTax')}:</span>
                      <span className="font-medium text-red-600">TZS {results.totalTax.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.effectiveRate')}:</span>
                      <span className="font-medium">{results.effectiveRate.toFixed(2)}%</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>{t('results.netIncome')}:</span>
                      <span className="text-primary">TZS {results.netIncome.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
