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
      // Additional table types will be added as we create migrations
    }
    Views: {
      [_ in never]: never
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
