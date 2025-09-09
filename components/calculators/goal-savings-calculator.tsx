'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function GoalSavingsCalculator() {
  const t = useTranslations('tools.calculators.goalSavings')
  const tCommon = useTranslations('tools.common')
  const [goalAmount, setGoalAmount] = useState('')
  const [currentSavings, setCurrentSavings] = useState('')
  const [monthlyContribution, setMonthlyContribution] = useState('')
  const [rate, setRate] = useState('')
  const [results, setResults] = useState<any>(null)

  const calculate = () => {
    const goal = parseFloat(goalAmount)
    const current = parseFloat(currentSavings) || 0
    const monthly = parseFloat(monthlyContribution)
    const r = parseFloat(rate) / 100

    if (goal && monthly && r) {
      const remaining = goal - current
      const monthlyRate = r / 12
      const months = Math.ceil(Math.log(1 + (remaining * monthlyRate) / monthly) / Math.log(1 + monthlyRate))
      const years = Math.ceil(months / 12)
      
      setResults({
        goalAmount: goal,
        currentSavings: current,
        remainingAmount: remaining,
        monthlyContribution: monthly,
        months: months,
        years: years,
        rate: r
      })
    }
  }

  const reset = () => {
    setGoalAmount('')
    setCurrentSavings('')
    setMonthlyContribution('')
    setRate('')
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
              <Label htmlFor="goalAmount">{t('inputs.goalAmount')}</Label>
              <Input
                id="goalAmount"
                type="number"
                value={goalAmount}
                onChange={(e) => setGoalAmount(e.target.value)}
                placeholder="5000000"
              />
            </div>
            <div>
              <Label htmlFor="currentSavings">{t('inputs.currentSavings')}</Label>
              <Input
                id="currentSavings"
                type="number"
                value={currentSavings}
                onChange={(e) => setCurrentSavings(e.target.value)}
                placeholder="500000"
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
                      <span>{t('results.goalAmount')}:</span>
                      <span className="font-medium">TZS {results.goalAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.currentSavings')}:</span>
                      <span className="font-medium">TZS {results.currentSavings.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.remainingAmount')}:</span>
                      <span className="font-medium">TZS {results.remainingAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.monthlyContribution')}:</span>
                      <span className="font-medium">TZS {results.monthlyContribution.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>{t('results.timeToGoal')}:</span>
                      <span className="text-primary">{results.years} years ({results.months} months)</span>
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
