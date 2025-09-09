'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function RetirementCalculator() {
  const t = useTranslations('tools.calculators.retirementCalculator')
  const tCommon = useTranslations('tools.common')
  const [currentAge, setCurrentAge] = useState('')
  const [retirementAge, setRetirementAge] = useState('')
  const [currentSavings, setCurrentSavings] = useState('')
  const [monthlyContribution, setMonthlyContribution] = useState('')
  const [expectedReturn, setExpectedReturn] = useState('')
  const [results, setResults] = useState<any>(null)

  const calculate = () => {
    const age = parseFloat(currentAge)
    const retireAge = parseFloat(retirementAge)
    const current = parseFloat(currentSavings) || 0
    const monthly = parseFloat(monthlyContribution)
    const returnRate = parseFloat(expectedReturn) / 100

    if (age && retireAge && monthly && returnRate) {
      const yearsToRetirement = retireAge - age
      const monthsToRetirement = yearsToRetirement * 12
      const monthlyReturnRate = returnRate / 12
      
      // Future value of current savings
      const futureValueCurrent = current * Math.pow(1 + returnRate, yearsToRetirement)
      
      // Future value of monthly contributions
      const futureValueContributions = monthly * (((1 + monthlyReturnRate) ** monthsToRetirement - 1) / monthlyReturnRate)
      
      const totalRetirementFund = futureValueCurrent + futureValueContributions
      const totalContributions = current + (monthly * monthsToRetirement)
      const totalGains = totalRetirementFund - totalContributions

      setResults({
        currentAge: age,
        retirementAge: retireAge,
        yearsToRetirement: yearsToRetirement,
        currentSavings: current,
        monthlyContribution: monthly,
        expectedReturn: returnRate,
        futureValueCurrent: futureValueCurrent,
        futureValueContributions: futureValueContributions,
        totalRetirementFund: totalRetirementFund,
        totalContributions: totalContributions,
        totalGains: totalGains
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
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="text-xl">{t('title')}</CardTitle>
        <CardDescription>{t('description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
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
                placeholder="60"
              />
            </div>
            <div>
              <Label htmlFor="currentSavings">{t('inputs.currentSavings')}</Label>
              <Input
                id="currentSavings"
                type="number"
                value={currentSavings}
                onChange={(e) => setCurrentSavings(e.target.value)}
                placeholder="1000000"
              />
            </div>
            <div>
              <Label htmlFor="monthlyContribution">{t('inputs.monthlyContribution')}</Label>
              <Input
                id="monthlyContribution"
                type="number"
                value={monthlyContribution}
                onChange={(e) => setMonthlyContribution(e.target.value)}
                placeholder="50000"
              />
            </div>
            <div>
              <Label htmlFor="expectedReturn">{t('inputs.expectedReturn')}</Label>
              <Input
                id="expectedReturn"
                type="number"
                value={expectedReturn}
                onChange={(e) => setExpectedReturn(e.target.value)}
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
                      <span>{t('results.yearsToRetirement')}:</span>
                      <span className="font-medium">{results.yearsToRetirement} years</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.currentSavings')}:</span>
                      <span className="font-medium">TZS {results.currentSavings.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.monthlyContribution')}:</span>
                      <span className="font-medium">TZS {results.monthlyContribution.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.totalContributions')}:</span>
                      <span className="font-medium">TZS {results.totalContributions.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.totalGains')}:</span>
                      <span className="font-medium text-green-600">TZS {results.totalGains.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>{t('results.totalRetirementFund')}:</span>
                      <span className="text-primary">TZS {results.totalRetirementFund.toLocaleString()}</span>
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
