import React from 'react'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, TrendingUp, TrendingDown, DollarSign, PiggyBank, CreditCard, Building2 } from 'lucide-react'

interface DashboardMetricProps {
  title: string
  value: string | number
  subtitle?: string
  icon?: React.ReactNode
  trend?: {
    value: number
    isPositive: boolean
    period: string
  }
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  className?: string
}

export function DashboardMetric({ 
  title, 
  value, 
  subtitle, 
  icon, 
  trend, 
  variant = 'default',
  className 
}: DashboardMetricProps) {
  const variantStyles = {
    default: 'bg-white border-gray-200',
    success: 'bg-green-50 border-green-200',
    warning: 'bg-yellow-50 border-yellow-200',
    danger: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200'
  }

  const iconColors = {
    default: 'text-gray-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    danger: 'text-red-600',
    info: 'text-blue-600'
  }

  return (
    <Card className={cn('transition-all duration-200 hover:shadow-md', variantStyles[variant], className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            {icon && <div className={cn('p-2 rounded-lg bg-white', iconColors[variant])}>{icon}</div>}
            <div>
              <CardTitle className="text-sm font-medium text-gray-600 uppercase tracking-wide">
                {title}
              </CardTitle>
              {subtitle && (
                <CardDescription className="text-xs text-gray-500 mt-1">
                  {subtitle}
                </CardDescription>
              )}
            </div>
          </div>
          {trend && (
            <div className="flex items-center space-x-1">
              <span className={cn(
                'text-sm font-medium',
                trend.isPositive ? 'text-green-600' : 'text-red-600'
              )}>
                {trend.isPositive ? '+' : ''}{trend.value}%
              </span>
              <span className="text-xs text-gray-500">vs {trend.period}</span>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-gray-900 mb-2">
          {value}
        </div>
      </CardContent>
    </Card>
  )
}

interface DashboardHeaderProps {
  title: string
  subtitle?: string
  actionButton?: {
    text: string
    onClick: () => void
    icon?: React.ReactNode
  }
  className?: string
}

export function DashboardHeader({ title, subtitle, actionButton, className }: DashboardHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between mb-8', className)}>
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
        {subtitle && (
          <p className="text-lg text-gray-600 mt-2">{subtitle}</p>
        )}
      </div>
      {actionButton && (
        <Button
          onClick={actionButton.onClick}
          className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 p-0"
        >
          {actionButton.icon || <Plus className="h-6 w-6" />}
        </Button>
      )}
    </div>
  )
}

interface DashboardGridProps {
  children: React.ReactNode
  columns?: 1 | 2 | 3 | 4
  gap?: 'sm' | 'md' | 'lg'
  className?: string
}

export function DashboardGrid({ children, columns = 3, gap = 'md', className }: DashboardGridProps) {
  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
  }

  const gapClasses = {
    sm: 'gap-4',
    md: 'gap-6',
    lg: 'gap-8'
  }

  return (
    <div className={cn('grid', columnClasses[columns], gapClasses[gap], className)}>
      {children}
    </div>
  )
}

interface DashboardSectionProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  actions?: React.ReactNode
  className?: string
}

export function DashboardSection({ title, subtitle, children, actions, className }: DashboardSectionProps) {
  return (
    <div className={cn('mb-8', className)}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          {subtitle && (
            <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
          )}
        </div>
        {actions && (
          <div className="flex items-center space-x-2">
            {actions}
          </div>
        )}
      </div>
      {children}
    </div>
  )
}

// Pre-configured dashboard layouts
interface FinancialOverviewProps {
  netWorth: number
  monthlyIncome: number
  monthlyExpenses: number
  monthlySavings: number
  trend?: {
    netWorth: number
    income: number
    expenses: number
  }
  className?: string
}

export function FinancialOverview({ 
  netWorth, 
  monthlyIncome, 
  monthlyExpenses, 
  monthlySavings,
  trend,
  className 
}: FinancialOverviewProps) {
  return (
    <DashboardSection 
      title="Financial Overview" 
      subtitle="Your current financial position"
      className={className}
    >
      <DashboardGrid columns={4}>
        <DashboardMetric
          title="Net Worth"
          value={`$${netWorth.toLocaleString()}`}
          icon={<DollarSign className="h-5 w-5" />}
          variant="success"
          trend={trend?.netWorth ? {
            value: Math.abs(trend.netWorth),
            isPositive: trend.netWorth > 0,
            period: "last month"
          } : undefined}
        />
        <DashboardMetric
          title="Monthly Income"
          value={`$${monthlyIncome.toLocaleString()}`}
          icon={<TrendingUp className="h-5 w-5" />}
          variant="info"
          trend={trend?.income ? {
            value: Math.abs(trend.income),
            isPositive: trend.income > 0,
            period: "last month"
          } : undefined}
        />
        <DashboardMetric
          title="Monthly Expenses"
          value={`$${monthlyExpenses.toLocaleString()}`}
          icon={<TrendingDown className="h-5 w-5" />}
          variant="danger"
          trend={trend?.expenses ? {
            value: Math.abs(trend.expenses),
            isPositive: trend.expenses < 0,
            period: "last month"
          } : undefined}
        />
        <DashboardMetric
          title="Monthly Savings"
          value={`$${monthlySavings.toLocaleString()}`}
          icon={<PiggyBank className="h-5 w-5" />}
          variant={monthlySavings >= 0 ? 'success' : 'danger'}
        />
      </DashboardGrid>
    </DashboardSection>
  )
}

interface BudgetOverviewProps {
  totalBudgeted: number
  totalSpent: number
  totalIncome: number
  remainingBudget: number
  className?: string
}

export function BudgetOverview({ 
  totalBudgeted, 
  totalSpent, 
  totalIncome, 
  remainingBudget,
  className 
}: BudgetOverviewProps) {
  const utilization = totalBudgeted > 0 ? (totalSpent / totalBudgeted) * 100 : 0

  return (
    <DashboardSection 
      title="Budget Overview" 
      subtitle="Current month budget status"
      className={className}
    >
      <DashboardGrid columns={4}>
        <DashboardMetric
          title="Total Budgeted"
          value={`$${totalBudgeted.toLocaleString()}`}
          icon={<CreditCard className="h-5 w-5" />}
          variant="info"
        />
        <DashboardMetric
          title="Total Spent"
          value={`$${totalSpent.toLocaleString()}`}
          icon={<TrendingDown className="h-5 w-5" />}
          variant={utilization > 90 ? 'danger' : utilization > 75 ? 'warning' : 'success'}
          subtitle={`${utilization.toFixed(1)}% utilized`}
        />
        <DashboardMetric
          title="Total Income"
          value={`$${totalIncome.toLocaleString()}`}
          icon={<Building2 className="h-5 w-5" />}
          variant="success"
        />
        <DashboardMetric
          title="Remaining Budget"
          value={`$${remainingBudget.toLocaleString()}`}
          icon={<PiggyBank className="h-5 w-5" />}
          variant={remainingBudget >= 0 ? 'success' : 'danger'}
        />
      </DashboardGrid>
    </DashboardSection>
  )
}
