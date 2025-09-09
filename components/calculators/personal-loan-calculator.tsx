'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function PersonalLoanCalculator() {
  const t = useTranslations('tools.calculators.personalLoan')
  const tCommon = useTranslations('tools.common')
  const [loanAmount, setLoanAmount] = useState('')
  const [interestRate, setInterestRate] = useState('')
  const [loanTerm, setLoanTerm] = useState('')
  const [results, setResults] = useState<any>(null)

  const calculate = () => {
    const principal = parseFloat(loanAmount)
    const rate = parseFloat(interestRate) / 100
    const years = parseFloat(loanTerm)

    if (principal && rate && years) {
      const monthlyRate = rate / 12
      const numPayments = years * 12
      const monthlyPayment = (principal * monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / 
                            (Math.pow(1 + monthlyRate, numPayments) - 1)
      const totalPayment = monthlyPayment * numPayments
      const totalInterest = totalPayment - principal

      setResults({
        loanAmount: principal,
        interestRate: rate,
        loanTerm: years,
        monthlyPayment: monthlyPayment,
        totalPayment: totalPayment,
        totalInterest: totalInterest
      })
    }
  }

  const reset = () => {
    setLoanAmount('')
    setInterestRate('')
    setLoanTerm('')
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
              <Label htmlFor="loanAmount">{t('inputs.loanAmount')}</Label>
              <Input
                id="loanAmount"
                type="number"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                placeholder="5000000"
              />
            </div>
            <div>
              <Label htmlFor="interestRate">{t('inputs.interestRate')}</Label>
              <Input
                id="interestRate"
                type="number"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                placeholder="18"
              />
            </div>
            <div>
              <Label htmlFor="loanTerm">{t('inputs.loanTerm')}</Label>
              <Input
                id="loanTerm"
                type="number"
                value={loanTerm}
                onChange={(e) => setLoanTerm(e.target.value)}
                placeholder="3"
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
                      <span>{t('results.loanAmount')}:</span>
                      <span className="font-medium">TZS {results.loanAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.interestRate')}:</span>
                      <span className="font-medium">{results.interestRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.loanTerm')}:</span>
                      <span className="font-medium">{results.loanTerm} years</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>{t('results.monthlyPayment')}:</span>
                      <span className="text-primary">TZS {results.monthlyPayment.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.totalInterest')}:</span>
                      <span className="font-medium text-red-600">TZS {results.totalInterest.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.totalPayment')}:</span>
                      <span className="font-medium">TZS {results.totalPayment.toLocaleString()}</span>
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
