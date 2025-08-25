import { z } from "zod"

// Validation schemas for financial data
export const financialAccountSchema = z.object({
  account_name: z.string().min(1).max(100),
  account_type: z.enum(["bank", "mobile_money"]),
  bank_name: z.string().max(100).optional(),
  account_number: z.string().max(50).optional(),
  balance: z.number().min(-1000000).max(100000000),
  currency: z.string().length(3).default("TZS"),
})

export const expenseSchema = z.object({
  expense_name: z.string().min(1).max(200),
  category: z.enum(["needs", "wants", "savings", "miscellaneous"]),
  subcategory: z.string().max(100).optional(),
  amount: z.number().positive().max(10000000),
  expense_date: z.string().refine((date) => {
    const d = new Date(date)
    const now = new Date()
    const minDate = new Date("2020-01-01")
    const maxDate = new Date()
    maxDate.setFullYear(maxDate.getFullYear() + 1)
    return d >= minDate && d <= maxDate
  }),
  frequency: z.enum(["one-time", "monthly", "weekly", "yearly"]),
})

export const billSchema = z.object({
  service_name: z.string().min(1).max(200),
  amount: z.number().positive().max(10000000),
  due_date: z.string().refine((date) => {
    const d = new Date(date)
    const minDate = new Date()
    minDate.setFullYear(minDate.getFullYear() - 1)
    return d >= minDate
  }),
  frequency: z.enum(["monthly", "weekly", "yearly"]),
})

export const incomeSourceSchema = z.object({
  source_name: z.string().min(1).max(200),
  source_type: z.enum(["salary", "business", "investment"]),
  amount: z.number().positive().max(50000000),
  frequency: z.enum(["monthly", "weekly", "yearly"]),
})

export const monthlyBudgetSchema = z.object({
  budget_month: z.string().refine((date) => {
    const d = new Date(`${date}-01`)
    return !Number.isNaN(d.getTime())
  }),
  category: z.enum(["needs", "wants", "savings", "miscellaneous"]),
  subcategory: z.string().max(100).optional(),
  budgeted_amount: z.number().positive().max(10000000),
  currency: z.string().length(3).default("TZS"),
})

export const userProfileSchema = z.object({
  full_name: z.string().min(1).max(200).optional(),
  phone_number: z.string().max(20).optional(),
  age_range: z.enum(["18-25", "26-35", "36-45", "46-55", "56-65", "65+"]).optional(),
  gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
  preferred_language: z.string().max(10).default("en"),
  default_currency: z.string().length(3).default("TZS"),
})

// Rate limiting configuration
export const rateLimits = {
  // API calls per minute per user
  createExpense: 10,
  createBill: 5,
  createAccount: 3,
  updateProfile: 2,
  deleteOperations: 5,
} as const

// Security validation functions
export function validateAmount(amount: number, maxAmount = 10000000): boolean {
  return amount > 0 && amount <= maxAmount && Number.isFinite(amount)
}

export function validateDateRange(startDate: string, endDate: string): boolean {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const minDate = new Date("2020-01-01")
  const maxDate = new Date()
  maxDate.setFullYear(maxDate.getFullYear() + 1)

  return start <= end && start >= minDate && end <= maxDate
}

export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, "")
}

export function validateCurrency(currency: string): boolean {
  const validCurrencies = ["TZS", "USD", "EUR", "GBP", "KES", "UGX"]
  return validCurrencies.includes(currency.toUpperCase())
}
