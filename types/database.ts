export interface Database {
  public: {
    Tables: {
      users_profile: {
        Row: {
          id: string
          full_name: string | null
          phone_number: string | null
          age_range: "18-25" | "26-35" | "36-45" | "46-55" | "56-65" | "65+" | null
          gender: "male" | "female" | "other" | "prefer_not_to_say" | null
          preferred_language: string
          default_currency: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          phone_number?: string | null
          age_range?: "18-25" | "26-35" | "36-45" | "46-55" | "56-65" | "65+" | null
          gender?: "male" | "female" | "other" | "prefer_not_to_say" | null
          preferred_language?: string
          default_currency?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          phone_number?: string | null
          age_range?: "18-25" | "26-35" | "36-45" | "46-55" | "56-65" | "65+" | null
          gender?: "male" | "female" | "other" | "prefer_not_to_say" | null
          preferred_language?: string
          default_currency?: string
          created_at?: string
          updated_at?: string
        }
      }
      financial_accounts: {
        Row: {
          id: string
          user_id: string
          account_name: string
          account_type: "bank" | "mobile_money"
          bank_name: string | null
          account_number: string | null
          balance: number
          currency: string
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          account_name: string
          account_type: "bank" | "mobile_money"
          bank_name?: string | null
          account_number?: string | null
          balance?: number
          currency?: string
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          account_name?: string
          account_type?: "bank" | "mobile_money"
          bank_name?: string | null
          account_number?: string | null
          balance?: number
          currency?: string
          is_active?: boolean
          created_at?: string
        }
      }
      account_breakdowns: {
        Row: {
          id: string
          account_id: string
          breakdown_type: "fixed" | "savings" | "current"
          amount: number
          created_at: string
        }
        Insert: {
          id?: string
          account_id: string
          breakdown_type: "fixed" | "savings" | "current"
          amount?: number
          created_at?: string
        }
        Update: {
          id?: string
          account_id?: string
          breakdown_type?: "fixed" | "savings" | "current"
          amount?: number
          created_at?: string
        }
      }
      income_sources: {
        Row: {
          id: string
          user_id: string
          source_name: string
          source_type: "salary" | "business" | "investment"
          amount: number
          frequency: "daily" | "weekly" | "monthly" | "yearly" | "once-off"
          computed_monthly_amount: number | null
          income_month: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          source_name: string
          source_type: "salary" | "business" | "investment"
          amount: number
          frequency: "daily" | "weekly" | "monthly" | "yearly" | "once-off"
          computed_monthly_amount?: number | null
          income_month?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          source_name?: string
          source_type?: "salary" | "business" | "investment"
          amount?: number
          frequency?: "daily" | "weekly" | "monthly" | "yearly" | "once-off"
          computed_monthly_amount?: number | null
          income_month?: string | null
          is_active?: boolean
          created_at?: string
        }
      }
      income_breakdowns: {
        Row: {
          id: string
          income_source_id: string
          breakdown_name: string
          amount: number
          created_at: string
        }
        Insert: {
          id?: string
          income_source_id: string
          breakdown_name: string
          amount: number
          created_at?: string
        }
        Update: {
          id?: string
          income_source_id?: string
          breakdown_name?: string
          amount?: number
          created_at?: string
        }
      }
      monthly_budgets: {
        Row: {
          id: string
          user_id: string
          budget_month: string
          category: "needs" | "wants" | "savings" | "miscellaneous"
          subcategory: string | null
          budgeted_amount: number
          actual_spent: number
          remaining_amount: number
          currency: string
          is_active: boolean
          last_updated: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          budget_month: string
          category: "needs" | "wants" | "savings" | "miscellaneous"
          subcategory?: string | null
          budgeted_amount: number
          actual_spent?: number
          remaining_amount?: number
          currency?: string
          is_active?: boolean
          last_updated?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          budget_month?: string
          category?: "needs" | "wants" | "savings" | "miscellaneous"
          subcategory?: string | null
          budgeted_amount?: number
          actual_spent?: number
          remaining_amount?: number
          currency?: string
          is_active?: boolean
          last_updated?: string
          created_at?: string
          updated_at?: string
        }
      }
      budget_tracking: {
        Row: {
          id: string
          user_id: string
          budget_id: string
          tracking_month: string
          budgeted_amount: number
          actual_spent: number
          variance: number
          variance_percentage: number
          last_calculated: string
        }
        Insert: {
          id?: string
          user_id: string
          budget_id: string
          tracking_month: string
          budgeted_amount: number
          actual_spent?: number
          variance?: number
          variance_percentage?: number
          last_calculated?: string
        }
        Update: {
          id?: string
          user_id?: string
          budget_id?: string
          tracking_month?: string
          budgeted_amount?: number
          actual_spent?: number
          variance?: number
          variance_percentage?: number
          last_calculated?: string
        }
      }
      transactions: {
        Row: {
          id: string
          user_id: string
          transaction_name: string
          amount: number
          transaction_type: "income" | "expense" | "transfer"
          category: string | null
          subcategory: string | null
          transaction_date: string
          description: string | null
          budget_id: string | null
          account_id: string | null
          is_budgeted: boolean
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          transaction_name: string
          amount: number
          transaction_type: "income" | "expense" | "transfer"
          category?: string | null
          subcategory?: string | null
          transaction_date: string
          description?: string | null
          budget_id?: string | null
          account_id?: string | null
          is_budgeted?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          transaction_name?: string
          amount?: number
          transaction_type?: "income" | "expense" | "transfer"
          category?: string | null
          subcategory?: string | null
          transaction_date?: string
          description?: string | null
          budget_id?: string | null
          account_id?: string | null
          is_budgeted?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      unified_transactions: {
        Row: {
          id: string
          user_id: string
          name: string
          amount: number
          type: "income" | "expense" | "transfer"
          category: "needs" | "wants" | "savings" | "miscellaneous"
          subcategory: string | null
          date: string
          frequency: "one-time" | "daily" | "weekly" | "monthly" | "yearly"
          budget_id: string | null
          account_id: string | null
          is_budgeted: boolean
          is_recurring: boolean
          related_bill_id: string | null
          status: "pending" | "completed" | "cancelled"
          description: string | null
          metadata: any
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          amount: number
          type: "income" | "expense" | "transfer"
          category: "needs" | "wants" | "savings" | "miscellaneous"
          subcategory?: string | null
          date: string
          frequency?: "one-time" | "daily" | "weekly" | "monthly" | "yearly"
          budget_id?: string | null
          account_id?: string | null
          is_budgeted?: boolean
          is_recurring?: boolean
          related_bill_id?: string | null
          status?: "pending" | "completed" | "cancelled"
          description?: string | null
          metadata?: any
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          amount?: number
          type?: "income" | "expense" | "transfer"
          category?: "needs" | "wants" | "savings" | "miscellaneous"
          subcategory?: string | null
          date?: string
          frequency?: "one-time" | "daily" | "weekly" | "monthly" | "yearly"
          budget_id?: string | null
          account_id?: string | null
          is_budgeted?: boolean
          is_recurring?: boolean
          related_bill_id?: string | null
          status?: "pending" | "completed" | "cancelled"
          description?: string | null
          metadata?: any
          created_at?: string
          updated_at?: string
        }
      }
      expenses: {
        Row: {
          id: string
          user_id: string
          expense_name: string
          category: "needs" | "wants" | "savings" | "miscellaneous"
          subcategory: string | null
          amount: number
          expense_date: string
          frequency: "one-time" | "monthly" | "weekly" | "yearly"
          account_id: string | null
          budget_id: string | null
          is_bill: boolean
          is_recurring: boolean
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          expense_name: string
          category: "needs" | "wants" | "savings" | "miscellaneous"
          subcategory?: string | null
          amount: number
          expense_date: string
          frequency: "one-time" | "monthly" | "weekly" | "yearly"
          account_id?: string | null
          budget_id?: string | null
          is_bill?: boolean
          is_recurring?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          expense_name?: string
          category?: "needs" | "wants" | "savings" | "miscellaneous"
          subcategory?: string | null
          amount?: number
          expense_date?: string
          frequency?: "one-time" | "monthly" | "weekly" | "yearly"
          account_id?: string | null
          budget_id?: string | null
          is_bill?: boolean
          is_recurring?: boolean
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      bills: {
        Row: {
          id: string
          user_id: string
          service_name: string
          amount: number
          due_date: string
          frequency: "daily" | "weekly" | "monthly" | "yearly"
          status: "upcoming" | "due" | "overdue" | "paid"
          account_id: string | null
          add_to_budget: boolean
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          service_name: string
          amount: number
          due_date: string
          frequency: "daily" | "weekly" | "monthly" | "yearly"
          status?: "upcoming" | "due" | "overdue" | "paid"
          account_id?: string | null
          add_to_budget?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          service_name?: string
          amount?: number
          due_date?: string
          frequency?: "daily" | "weekly" | "monthly" | "yearly"
          status?: "upcoming" | "due" | "overdue" | "paid"
          account_id?: string | null
          add_to_budget?: boolean
          created_at?: string
        }
      }
      calendar_events: {
        Row: {
          id: string
          user_id: string
          title: string
          event_type: "bill" | "income" | "reminder" | "other"
          amount: number | null
          event_date: string
          frequency: string | null
          is_recurring: boolean
          related_bill_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          event_type: "bill" | "income" | "reminder" | "other"
          amount?: number | null
          event_date: string
          frequency?: string | null
          is_recurring?: boolean
          related_bill_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          event_type?: "bill" | "income" | "reminder" | "other"
          amount?: number | null
          event_date?: string
          frequency?: string | null
          is_recurring?: boolean
          related_bill_id?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      financial_overview: {
        Row: {
          user_id: string
          full_name: string | null
          net_worth: number
          monthly_income: number
          monthly_expenses: number
          total_budgets: number
          over_budget_count: number
          total_accounts: number
          last_transaction_date: string | null
        }
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

export interface DateFilter {
  startDate?: string
  endDate?: string
  month?: string
  year?: string
  period?: "week" | "month" | "quarter" | "year"
}

export interface BudgetSummary {
  category: string
  subcategory?: string
  budgeted: number
  actual: number
  variance: number
  variancePercentage: number
}

export interface FinancialAccountWithBreakdowns {
  id: string
  user_id: string
  account_name: string
  account_type: "bank" | "mobile_money"
  bank_name: string | null
  account_number: string | null
  balance: number
  currency: string
  is_active: boolean
  created_at: string
  account_breakdowns: {
    id: string
    account_id: string
    breakdown_type: "fixed" | "savings" | "current"
    amount: number
    created_at: string
  }[]
}

export interface IncomeSourceWithBreakdowns {
  id: string
  user_id: string
  source_name: string
  source_type: "salary" | "business" | "investment"
  amount: number
  frequency: "monthly" | "weekly" | "yearly"
  is_active: boolean
  created_at: string
  income_breakdowns: {
    id: string
    income_source_id: string
    breakdown_name: string
    amount: number
    created_at: string
  }[]
}

export interface BudgetWithTracking {
  id: string
  user_id: string
  budget_month: string
  category: "needs" | "wants" | "savings" | "miscellaneous"
  subcategory: string | null
  budgeted_amount: number
  currency: string
  is_active: boolean
  created_at: string
  updated_at: string
  budget_tracking: {
    id: string
    user_id: string
    budget_id: string
    tracking_month: string
    budgeted_amount: number
    actual_spent: number
    variance: number
    variance_percentage: number
    last_calculated: string
  }[]
}
