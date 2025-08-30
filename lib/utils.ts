import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Currency formatting utilities
export function formatCurrency(amount: number, currency: string = "TZS"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatCurrencyShort(amount: number, currency: string = "TZS"): string {
  if (amount >= 1000000) {
    return `${currency} ${(amount / 1000000).toFixed(1)}M`
  } else if (amount >= 1000) {
    return `${currency} ${(amount / 1000).toFixed(1)}K`
  }
  return `${currency} ${amount}`
}

// Date formatting utilities
export function formatDate(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function formatDateShort(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })
}

export function getMonthYear(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  })
}

export function getCurrentMonth(): string {
  const now = new Date()
  return now.toISOString().slice(0, 7) // YYYY-MM format
}

export function getPreviousMonth(): string {
  const now = new Date()
  now.setMonth(now.getMonth() - 1)
  return now.toISOString().slice(0, 7)
}

export function getNextMonth(): string {
  const now = new Date()
  now.setMonth(now.getMonth() + 1)
  return now.toISOString().slice(0, 7)
}

// Status utilities
export function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case "overdue":
      return "bg-red-500"
    case "due":
      return "bg-orange-500"
    case "upcoming":
      return "bg-blue-500"
    case "paid":
      return "bg-green-500"
    default:
      return "bg-gray-500"
  }
}

export function getStatusText(status: string): string {
  return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
}

// Validation utilities
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function isValidPhoneNumber(phone: string): boolean {
  const phoneRegex = /^\+?[\d\s\-\(\)]+$/
  return phoneRegex.test(phone)
}

export function isValidAmount(amount: string): boolean {
  const amountRegex = /^\d+(\.\d{1,2})?$/
  return amountRegex.test(amount) && parseFloat(amount) > 0
}

// Array utilities
export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((groups, item) => {
    const group = String(item[key])
    groups[group] = groups[group] || []
    groups[group].push(item)
    return groups
  }, {} as Record<string, T[]>)
}

export function sumBy<T>(array: T[], key: keyof T): number {
  return array.reduce((sum, item) => {
    const value = item[key]
    return sum + (typeof value === "number" ? value : 0)
  }, 0)
}

// Debounce utility
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

// Local storage utilities
export function getLocalStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue
  try {
    const item = window.localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

export function setLocalStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore errors
  }
}

// Error handling utilities
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === "string") return error
  return "An unknown error occurred"
}

// Percentage calculation
export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0
  return Math.round((value / total) * 100)
}

// Variance calculation
export function calculateVariance(budgeted: number, actual: number): number {
  return budgeted - actual
}

export function calculateVariancePercentage(budgeted: number, actual: number): number {
  if (budgeted === 0) return 0
  return Math.round(((budgeted - actual) / budgeted) * 100)
}

// Income calculation utilities for consistent computation across all pages
export function calculateMonthlyIncome(amount: number, frequency: string): number {
  switch (frequency) {
    case "daily":
      return amount * 30 // Assume 30 days per month
    case "weekly":
      return amount * 4.33 // 52 weeks / 12 months = 4.33
    case "monthly":
      return amount // Already monthly
    case "yearly":
      return amount / 12 // Convert yearly to monthly
    case "once-off":
      return amount // Once-off amounts are only for their specific month
    default:
      return amount
  }
}

export function calculateTotalMonthlyIncome(incomeSources: Array<{ amount: number; frequency: string }>): number {
  return incomeSources.reduce((total, source) => {
    return total + calculateMonthlyIncome(source.amount, source.frequency)
  }, 0)
}

export function getIncomeFrequencyLabel(frequency: string): string {
  switch (frequency) {
    case "daily":
      return "Daily"
    case "weekly":
      return "Weekly"
    case "monthly":
      return "Monthly"
    case "yearly":
      return "Yearly"
    case "once-off":
      return "Once-off"
    default:
      return frequency
  }
}

export function getIncomeFrequencyDescription(frequency: string, amount: number, incomeMonth?: string | null): string {
  const monthlyAmount = calculateMonthlyIncome(amount, frequency)
  switch (frequency) {
    case "daily":
      return `${formatCurrency(amount)} per day (${formatCurrency(monthlyAmount)} per month)`
    case "weekly":
      return `${formatCurrency(amount)} per week (${formatCurrency(monthlyAmount)} per month)`
    case "monthly":
      return `${formatCurrency(amount)} per month`
    case "yearly":
      return `${formatCurrency(amount)} per year (${formatCurrency(monthlyAmount)} per month)`
    case "once-off":
      return `${formatCurrency(amount)} once-off${incomeMonth ? ` (${incomeMonth})` : ''}`
    default:
      return formatCurrency(amount)
      }
}

/**
 * Calculate bill status based on due date
 * @param dueDate - The bill's due date (ISO string)
 * @returns The calculated status: 'overdue', 'due', or 'upcoming'
 */
export function calculateBillStatus(dueDate: string): "overdue" | "due" | "upcoming" {
  const today = new Date()
  today.setHours(0, 0, 0, 0) // Reset time to start of day
  
  const due = new Date(dueDate)
  due.setHours(0, 0, 0, 0) // Reset time to start of day
  
  const diffTime = due.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) {
    return "overdue"
  } else if (diffDays === 0) {
    return "due"
  } else {
    return "upcoming"
  }
}

/**
 * Check if a bill is overdue (due date has passed)
 * @param dueDate - The bill's due date (ISO string)
 * @returns true if the bill is overdue
 */
export function isBillOverdue(dueDate: string): boolean {
  return calculateBillStatus(dueDate) === "overdue"
}

/**
 * Check if a bill is due today
 * @param dueDate - The bill's due date (ISO string)
 * @returns true if the bill is due today
 */
export function isBillDueToday(dueDate: string): boolean {
  return calculateBillStatus(dueDate) === "due"
}

/**
 * Check if a bill is upcoming (due date is in the future)
 * @param dueDate - The bill's due date (ISO string)
 * @returns true if the bill is upcoming
 */
export function isBillUpcoming(dueDate: string): boolean {
  return calculateBillStatus(dueDate) === "upcoming"
}
