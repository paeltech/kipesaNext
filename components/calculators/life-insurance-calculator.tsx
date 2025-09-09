'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function LifeInsuranceCalculator() {
  const t = useTranslations('tools.calculators.lifeInsurance')
  const tCommon = useTranslations('tools.common')
  const [annualIncome, setAnnualIncome] = useState('')
  const [debts, setDebts] = useState('')
  const [children, setChildren] = useState('')
  const [results, setResults] = useState<any>(null)

  const calculate = () => {
    const income = parseFloat(annualIncome)
    const debt = parseFloat(debts) || 0
    const childrenCount = parseInt(children) || 0

    if (income) {
      const baseCoverage = income * 10
      const debtCoverage = debt
      const childrenCoverage = childrenCount * (income * 0.5)
      const totalCoverage = baseCoverage + debtCoverage + childrenCoverage
      
      setResults({
        annualIncome: income,
        debts: debt,
        children: childrenCount,
        baseCoverage: baseCoverage,
        debtCoverage: debtCoverage,
        childrenCoverage: childrenCoverage,
        totalCoverage: totalCoverage
      })
    }
  }

  const reset = () => {
    setAnnualIncome('')
    setDebts('')
    setChildren('')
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
            <div>
              <Label htmlFor="debts">{t('inputs.debts')}</Label>
              <Input
                id="debts"
                type="number"
                value={debts}
                onChange={(e) => setDebts(e.target.value)}
                placeholder="500000"
              />
            </div>
            <div>
              <Label htmlFor="children">{t('inputs.children')}</Label>
              <Input
                id="children"
                type="number"
                value={children}
                onChange={(e) => setChildren(e.target.value)}
                placeholder="2"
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
                      <span>{t('results.baseCoverage')}:</span>
                      <span className="font-medium">TZS {results.baseCoverage.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.debtCoverage')}:</span>
                      <span className="font-medium">TZS {results.debtCoverage.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.childrenCoverage')}:</span>
                      <span className="font-medium">TZS {results.childrenCoverage.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>{t('results.totalCoverage')}:</span>
                      <span className="text-primary">TZS {results.totalCoverage.toLocaleString()}</span>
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
