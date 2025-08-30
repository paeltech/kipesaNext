import React from 'react'
import { cn } from '@/lib/utils'

interface FinancialCardProps {
  title: string
  value: string | number
  subtitle?: string
  trend?: {
    value: number
    isPositive: boolean
    period: string
  }
  icon?: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  onClick?: () => void
  children?: React.ReactNode
}

const variantStyles = {
  default: 'bg-white border-gray-200 text-gray-900',
  success: 'bg-green-50 border-green-200 text-green-900',
  warning: 'bg-yellow-50 border-yellow-200 text-yellow-900',
  danger: 'bg-red-50 border-red-200 text-red-900',
  info: 'bg-blue-50 border-blue-200 text-blue-900'
}

const sizeStyles = {
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8'
}

export function FinancialCard({
  title,
  value,
  subtitle,
  trend,
  icon,
  variant = 'default',
  size = 'md',
  className,
  onClick,
  children
}: FinancialCardProps) {
  return (
    <div
      className={cn(
        'rounded-lg border shadow-sm transition-all duration-200',
        variantStyles[variant],
        sizeStyles[size],
        onClick && 'cursor-pointer hover:shadow-md hover:scale-[1.02]',
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {icon && <div className="text-gray-500">{icon}</div>}
            <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wide">
              {title}
            </h3>
          </div>
          
          <div className="mb-1">
            <span className={cn(
              'font-bold',
              size === 'sm' ? 'text-2xl' : size === 'md' ? 'text-3xl' : 'text-4xl'
            )}>
              {value}
            </span>
          </div>
          
          {subtitle && (
            <p className="text-sm text-gray-500 mb-3">{subtitle}</p>
          )}
          
          {trend && (
            <div className="flex items-center gap-1">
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
        
        {children && (
          <div className="ml-4">
            {children}
          </div>
        )}
      </div>
    </div>
  )
}

// Specialized financial card variants
export function BalanceCard({ 
  title, 
  balance, 
  currency = 'TZS', 
  trend, 
  ...props 
}: Omit<FinancialCardProps, 'value'> & { 
  balance: number 
  currency?: string 
}) {
  const formatBalance = (amount: number) => {
    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M ${currency}`
    } else if (amount >= 1000) {
      return `${(amount / 1000).toFixed(1)}K ${currency}`
    }
    return `${amount.toLocaleString()} ${currency}`
  }

  return (
    <FinancialCard
      title={title}
      value={formatBalance(balance)}
      variant={balance >= 0 ? 'success' : 'danger'}
      {...props}
    />
  )
}

export function BudgetCard({ 
  title, 
  budgeted, 
  spent, 
  currency = 'TZS', 
  ...props 
}: Omit<FinancialCardProps, 'value'> & { 
  budgeted: number 
  spent: number 
  currency?: string 
}) {
  const remaining = budgeted - spent
  const utilization = (spent / budgeted) * 100
  const variant = utilization > 90 ? 'danger' : utilization > 75 ? 'warning' : 'success'

  return (
    <FinancialCard
      title={title}
      value={`${utilization.toFixed(1)}%`}
      subtitle={`${remaining.toLocaleString()} ${currency} remaining`}
      variant={variant}
      {...props}
    />
  )
}

export function TransactionCard({ 
  title, 
  amount, 
  type, 
  category, 
  date, 
  ...props 
}: Omit<FinancialCardProps, 'value'> & { 
  amount: number 
  type: 'income' | 'expense' | 'transfer'
  category: string
  date: string
}) {
  const formatAmount = (amount: number) => {
    const prefix = type === 'expense' ? '-' : type === 'income' ? '+' : ''
    return `${prefix}${amount.toLocaleString()} TZS`
  }

  const variant = type === 'income' ? 'success' : type === 'expense' ? 'danger' : 'info'

  return (
    <FinancialCard
      title={title}
      value={formatAmount(amount)}
      subtitle={`${category} • ${new Date(date).toLocaleDateString()}`}
      variant={variant}
      {...props}
    />
  )
}
