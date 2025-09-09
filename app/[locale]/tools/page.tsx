'use client'

import { useTranslations } from 'next-intl'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calculator, PiggyBank, Shield, Receipt, Home, Clock, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import Header from '@/components/header'
import { SearchHero } from '@/components/search-hero'
import { Footer } from '@/components/footer'

interface CalculatorCardProps {
  title: string
  description: string
  href: string
  icon: React.ReactNode
  category: string
}

function CalculatorCard({ title, description, href, icon, category }: CalculatorCardProps) {
  return (
    <Card className="group hover:shadow-lg transition-all duration-200 hover:scale-[1.02]">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3 mb-2">
          <div className="p-2 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
            {icon}
          </div>
          <div>
            <CardTitle className="text-lg group-hover:text-primary transition-colors">{title}</CardTitle>
            <span className="text-xs text-muted-foreground font-medium">{category}</span>
          </div>
        </div>
        <CardDescription className="text-sm leading-relaxed">{description}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <Button asChild className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
          <Link href={href} className="flex items-center justify-center gap-2">
            Use Calculator
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

export default function ToolsPage() {
  const t = useTranslations('tools')

  const calculators = [
    // Investments
    {
      title: t('calculators.compoundInterest.title'),
      description: t('calculators.compoundInterest.description'),
      href: '/tools/compound-interest',
      icon: <Calculator className="h-5 w-5" />,
      category: t('categories.investments')
    },
    {
      title: t('calculators.sipCalculator.title'),
      description: t('calculators.sipCalculator.description'),
      href: '/tools/sip-calculator',
      icon: <Calculator className="h-5 w-5" />,
      category: t('categories.investments')
    },
    // Savings
    {
      title: t('calculators.emergencyFund.title'),
      description: t('calculators.emergencyFund.description'),
      href: '/tools/emergency-fund',
      icon: <PiggyBank className="h-5 w-5" />,
      category: t('categories.savings')
    },
    {
      title: t('calculators.goalSavings.title'),
      description: t('calculators.goalSavings.description'),
      href: '/tools/goal-savings',
      icon: <PiggyBank className="h-5 w-5" />,
      category: t('categories.savings')
    },
    // Insurance
    {
      title: t('calculators.lifeInsurance.title'),
      description: t('calculators.lifeInsurance.description'),
      href: '/tools/life-insurance',
      icon: <Shield className="h-5 w-5" />,
      category: t('categories.insurance')
    },
    // Taxes
    {
      title: t('calculators.incomeTax.title'),
      description: t('calculators.incomeTax.description'),
      href: '/tools/income-tax',
      icon: <Receipt className="h-5 w-5" />,
      category: t('categories.taxes')
    },
    // Loans & Mortgages
    {
      title: t('calculators.mortgageCalculator.title'),
      description: t('calculators.mortgageCalculator.description'),
      href: '/tools/mortgage',
      icon: <Home className="h-5 w-5" />,
      category: t('categories.loans')
    },
    {
      title: t('calculators.loanCalculator.title'),
      description: t('calculators.loanCalculator.description'),
      href: '/tools/personal-loan',
      icon: <Home className="h-5 w-5" />,
      category: t('categories.loans')
    },
    // Retirement
    {
      title: t('calculators.retirementCalculator.title'),
      description: t('calculators.retirementCalculator.description'),
      href: '/tools/retirement',
      icon: <Clock className="h-5 w-5" />,
      category: t('categories.retirement')
    }
  ]

  const categories = [
    {
      name: t('categories.investments'),
      icon: <Calculator className="h-5 w-5" />,
      calculators: calculators.filter(calc => calc.category === t('categories.investments'))
    },
    {
      name: t('categories.savings'),
      icon: <PiggyBank className="h-5 w-5" />,
      calculators: calculators.filter(calc => calc.category === t('categories.savings'))
    },
    {
      name: t('categories.insurance'),
      icon: <Shield className="h-5 w-5" />,
      calculators: calculators.filter(calc => calc.category === t('categories.insurance'))
    },
    {
      name: t('categories.taxes'),
      icon: <Receipt className="h-5 w-5" />,
      calculators: calculators.filter(calc => calc.category === t('categories.taxes'))
    },
    {
      name: t('categories.loans'),
      icon: <Home className="h-5 w-5" />,
      calculators: calculators.filter(calc => calc.category === t('categories.loans'))
    },
    {
      name: t('categories.retirement'),
      icon: <Clock className="h-5 w-5" />,
      calculators: calculators.filter(calc => calc.category === t('categories.retirement'))
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
          <p className="text-muted-foreground text-lg">{t('subtitle')}</p>
        </div>

      <div className="space-y-12">
        {categories.map((category) => (
          <section key={category.name} className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                {category.icon}
              </div>
              <h2 className="text-2xl font-semibold">{category.name}</h2>
              <div className="flex-1 h-px bg-border"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.calculators.map((calculator, index) => (
                <CalculatorCard
                  key={`${category.name}-${index}`}
                  title={calculator.title}
                  description={calculator.description}
                  href={calculator.href}
                  icon={calculator.icon}
                  category={calculator.category}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
      </main>
      
      <Footer />
    </div>
  )
}
