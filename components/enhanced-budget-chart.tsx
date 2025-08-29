"use client"

import { useState, useEffect } from "react"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Legend, Tooltip, CartesianGrid } from "recharts"
import { getMonthlyBudgets, getBudgetSummary } from "@/lib/actions/budgets"
import { formatCurrency } from "@/lib/utils"
import type { Database } from "@/types/database"

type MonthlyBudget = Database["public"]["Tables"]["monthly_budgets"]["Row"] & {
  budget_tracking?: Database["public"]["Tables"]["budget_tracking"]["Row"][]
}

interface EnhancedBudgetChartProps {
  month: string
  totalIncome: number // Total income including one-off incomes for the month
}

export default function EnhancedBudgetChart({ month, totalIncome }: EnhancedBudgetChartProps) {
  const [monthlyBudgets, setMonthlyBudgets] = useState<MonthlyBudget[]>([])
  const [budgetSummary, setBudgetSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedBudgetFramework, setSelectedBudgetFramework] = useState<string>("60-30-10")

  // Budget framework definitions
  const budgetFrameworks = {
    "60-30-10": {
      name: "60/30/10 Rule",
      description: "60% Needs, 30% Wants, 10% Savings",
      allocations: {
        needs: 0.60,
        wants: 0.30,
        savings: 0.10,
        miscellaneous: 0.00
      }
    },
    "50-30-20": {
      name: "50/30/20 Rule",
      description: "50% Needs, 30% Wants, 20% Savings",
      allocations: {
        needs: 0.50,
        wants: 0.30,
        savings: 0.20,
        miscellaneous: 0.00
      }
    },
    "70-20-10": {
      name: "70/20/10 Rule",
      description: "70% Needs, 20% Wants, 10% Savings",
      allocations: {
        needs: 0.70,
        wants: 0.20,
        savings: 0.10,
        miscellaneous: 0.00
      }
    },
    "80-20": {
      name: "80/20 Rule",
      description: "80% Needs & Wants, 20% Savings",
      allocations: {
        needs: 0.60,
        wants: 0.20,
        savings: 0.20,
        miscellaneous: 0.00
      }
    }
  }

  // Load budget data when month changes
  useEffect(() => {
    loadBudgetData()
  }, [month])

  const loadBudgetData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Load monthly budgets
      const { data: budgets, error: budgetsError } = await getMonthlyBudgets(month)
      if (budgetsError) {
        throw new Error(budgetsError)
      }

      // Load budget summary
      const { data: summary, error: summaryError } = await getBudgetSummary(month)
      if (summaryError) {
        throw new Error(summaryError)
      }

      // Transform the data to include empty budget_tracking array
      const transformedBudgets = (budgets || []).map(budget => ({
        ...budget,
        budget_tracking: []
      }))

      setMonthlyBudgets(transformedBudgets)
      setBudgetSummary(summary)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load budget data")
      console.error("Error loading budget data:", err)
    } finally {
      setLoading(false)
    }
  }

  // Generate chart data from monthly budgets with ideal framework values
  const generateChartData = () => {
    const categories = ['needs', 'wants', 'savings', 'miscellaneous']
    const selectedFramework = budgetFrameworks[selectedBudgetFramework as keyof typeof budgetFrameworks]
    
    return categories.map(category => {
      const budget = monthlyBudgets.find(b => b.category === category)
      const idealAmount = totalIncome * (selectedFramework.allocations[category as keyof typeof selectedFramework.allocations] || 0)
      
      if (budget) {
        const tracking = budget.budget_tracking?.[0]
        return {
          category: category.charAt(0).toUpperCase() + category.slice(1),
          ideal: Math.round(idealAmount / 1000), // Convert to thousands for chart
          budgeted: Math.round(budget.budgeted_amount / 1000),
          actual: tracking ? Math.round(Number(tracking.actual_spent) / 1000) : 0
        }
      }
      return {
        category: category.charAt(0).toUpperCase() + category.slice(1),
        ideal: Math.round(idealAmount / 1000),
        budgeted: 0,
        actual: 0
      }
    })
  }

  const chartData = generateChartData()

  if (loading) {
    return (
      <div className="flex items-center justify-center h-80">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-2"></div>
          <p className="text-gray-600 text-sm">Loading budget data...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-80">
        <div className="text-center text-red-600">
          <p className="text-sm">Error loading budget data</p>
          <p className="text-xs mt-1">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-col mb-6">
        <h3 className="text-lg font-semibold text-gray-900 w-full">Budget Framework Analysis</h3>
        <div className="flex items-center space-x-4 mt-2">
          <label className="text-sm font-medium text-gray-700">Choose your Framework:</label>
          <select
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            value={selectedBudgetFramework}
            onChange={(e) => setSelectedBudgetFramework(e.target.value)}
          >
            {Object.entries(budgetFrameworks).map(([key, framework]) => (
              <option key={key} value={key}>
                {framework.name}
              </option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-xs text-blue-800">
          <strong>{budgetFrameworks[selectedBudgetFramework as keyof typeof budgetFrameworks].name}:</strong>{" "}
          {budgetFrameworks[selectedBudgetFramework as keyof typeof budgetFrameworks].description}
        </p>
        <p className="text-xs text-blue-600 mt-1">
          Based on total expected income: {formatCurrency(totalIncome)}
        </p>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barCategoryGap="20%">
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="category" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#6b7280" }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: "#6b7280" }}
              label={{ value: 'Amount (Thousands TZS)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle' } }}
              tickFormatter={(value) => `${value}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "white",
                border: "1px solid #e5e7eb",
                borderRadius: "8px",
                boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
              }}
              formatter={(value: any, name: string) => [
                `${Math.round(value * 1000).toLocaleString()} TZS`,
                name.charAt(0).toUpperCase() + name.slice(1),
              ]}
              labelStyle={{ color: "#374151", fontWeight: "medium" }}
            />
            <Legend />
            <Bar dataKey="ideal" fill="#10b981" name="Ideal (Framework)" />
            <Bar dataKey="budgeted" fill="#374151" name="Budgeted" />
            <Bar dataKey="actual" fill="#84cc16" name="Actual Spent" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
