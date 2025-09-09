'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function CompoundInterestCalculator() {
  const t = useTranslations('tools.calculators.compoundInterest')
  const tCommon = useTranslations('tools.common')
  const [principal, setPrincipal] = useState('')
  const [rate, setRate] = useState('')
  const [time, setTime] = useState('')
  const [frequency, setFrequency] = useState('12')
  const [results, setResults] = useState<any>(null)

  const calculateCompoundInterest = () => {
    const p = parseFloat(principal)
    const r = parseFloat(rate) / 100
    const t = parseFloat(time)
    const n = parseInt(frequency)

    if (isNaN(p) || isNaN(r) || isNaN(t) || isNaN(n)) return

    const amount = p * Math.pow(1 + r / n, n * t)
    const interest = amount - p

    setResults({
      principal: p,
      amount: amount,
      interest: interest,
      rate: parseFloat(rate),
      time: t,
      frequency: n
    })
  }

  const resetCalculator = () => {
    setPrincipal('')
    setRate('')
    setTime('')
    setFrequency('12')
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
              <Label htmlFor="principal">{t('inputs.principal')}</Label>
              <Input
                id="principal"
                type="number"
                value={principal}
                onChange={(e) => setPrincipal(e.target.value)}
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
            <div>
              <Label htmlFor="frequency">{t('inputs.frequency')}</Label>
              <Select value={frequency} onValueChange={setFrequency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">{t('frequency.annually')}</SelectItem>
                  <SelectItem value="2">{t('frequency.semiAnnually')}</SelectItem>
                  <SelectItem value="4">{t('frequency.quarterly')}</SelectItem>
                  <SelectItem value="12">{t('frequency.monthly')}</SelectItem>
                  <SelectItem value="365">{t('frequency.daily')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button onClick={calculateCompoundInterest} className="flex-1">
                {tCommon('calculate')}
              </Button>
              <Button variant="outline" onClick={resetCalculator}>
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
                      <span>{t('results.principal')}:</span>
                      <span className="font-medium">TZS {results.principal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('results.interest')}:</span>
                      <span className="font-medium text-green-600">TZS {results.interest.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold border-t pt-2">
                      <span>{t('results.total')}:</span>
                      <span className="text-primary">TZS {results.amount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  <p>{t('results.note', { 
                    rate: results.rate, 
                    time: results.time, 
                    frequency: results.frequency 
                  })}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
