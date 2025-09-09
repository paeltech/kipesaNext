'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function EmergencyFundCalculator() {
  const t = useTranslations('tools.calculators.emergencyFund')
  const tCommon = useTranslations('tools.common')
  const [monthlyExpenses, setMonthlyExpenses] = useState('')
  const [months, setMonths] = useState('6')
  const [results, setResults] = useState<{
    emergencyFund: number
    monthlyExpenses: number
    months: number
  } | null>(null)

  const calculate = () => {
    const expenses = parseFloat(monthlyExpenses)
    const monthsValue = parseInt(months)

    if (expenses && monthsValue) {
      const emergencyFund = expenses * monthsValue
      
      setResults({
        emergencyFund,
        monthlyExpenses: expenses,
        months: monthsValue
      })
    }
  }

  const reset = () => {
    setMonthlyExpenses('')
    setMonths('6')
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
              <Label htmlFor="monthlyExpenses">{t('inputs.monthlyExpenses')}</Label>
              <Input
                id="monthlyExpenses"
                type="number"
                value={monthlyExpenses}
                onChange={(e) => setMonthlyExpenses(e.target.value)}
                placeholder="200000"
              />
            </div>
            <div>
              <Label htmlFor="months">{t('inputs.months')}</Label>
              <Select value={months} onValueChange={setMonths}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 months</SelectItem>
                  <SelectItem value="6">6 months</SelectItem>
                  <SelectItem value="9">9 months</SelectItem>
                  <SelectItem value="12">12 months</SelectItem>
                </SelectContent>
              </Select>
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
                      <span>{t('results.monthlyExpenses')}:</span>
                      <span className="font-medium">TZS {results.monthlyExpenses.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.months')}:</span>
                      <span className="font-medium">{results.months} months</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>{t('results.emergencyFund')}:</span>
                      <span className="text-primary">TZS {results.emergencyFund.toLocaleString()}</span>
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
