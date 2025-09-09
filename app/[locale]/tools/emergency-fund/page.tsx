'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import Header from '@/components/header'
import { SearchHero } from '@/components/search-hero'
import { Footer } from '@/components/footer'

export default function EmergencyFundCalculator() {
  const t = useTranslations('tools.calculators.emergencyFund')
  const tCommon = useTranslations('tools.common')
  const [monthlyExpenses, setMonthlyExpenses] = useState('')
  const [months, setMonths] = useState('6')
  const [results, setResults] = useState<{
    emergencyFund: number
    monthlyTarget: number
  } | null>(null)

  const calculate = () => {
    const expenses = parseFloat(monthlyExpenses)
    const monthsCoverage = parseFloat(months)

    if (expenses && monthsCoverage) {
      const emergencyFund = expenses * monthsCoverage
      const monthlyTarget = emergencyFund / 12 // Assuming 1 year to build
      
      setResults({
        emergencyFund,
        monthlyTarget
      })
    }
  }

  const reset = () => {
    setMonthlyExpenses('')
    setMonths('6')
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
                <Label htmlFor="monthlyExpenses">{t('inputs.monthlyExpenses')}</Label>
                <Input
                  id="monthlyExpenses"
                  type="number"
                  value={monthlyExpenses}
                  onChange={(e) => setMonthlyExpenses(e.target.value)}
                  placeholder="500000"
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
              <div className="mt-6 p-6 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold mb-4 text-lg">{tCommon('results')}</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-blue-200">
                    <span className="text-sm font-medium">{t('results.emergencyFund')}:</span>
                    <span className="font-bold text-lg">TZS {results.emergencyFund.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-sm font-medium">{t('results.monthlyTarget')}:</span>
                    <span className="font-bold text-lg text-blue-600">TZS {results.monthlyTarget.toLocaleString()}</span>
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
