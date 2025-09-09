'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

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
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-xl">{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="monthlyAmount">{t('inputs.monthlyAmount')}</Label>
              <Input
                id="monthlyAmount"
                type="number"
                value={monthlyAmount}
                onChange={(e) => setMonthlyAmount(e.target.value)}
                placeholder="50000"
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
                      <span>{t('results.totalInvested')}:</span>
                      <span className="font-medium">TZS {results.totalInvested.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.gains')}:</span>
                      <span className="font-medium text-green-600">TZS {results.gains.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>{t('results.totalValue')}:</span>
                      <span className="text-primary">TZS {results.totalValue.toLocaleString()}</span>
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
