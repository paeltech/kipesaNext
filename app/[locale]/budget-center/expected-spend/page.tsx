"use client"

import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Plus, ChevronLeft, ArrowUp, ArrowDown, RefreshCw, AlertCircle, Info } from "lucide-react"
import Link from "next/link"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Legend, Tooltip, CartesianGrid } from "recharts"
import AddExpenseModal from "@/components/add-expense-modal"
import { useState, useEffect } from "react"
import { getMonthlyBudgets, getBudgetSummary } from "@/lib/actions/budgets"
import { getTotalExpectedIncome } from "@/lib/actions/income-sources"
import { formatCurrency } from "@/lib/utils"
import type { Database } from "@/types/database"

type MonthlyBudget = Database["public"]["Tables"]["monthly_budgets"]["Row"] & {
  budget_tracking?: Database["public"]["Tables"]["budget_tracking"]["Row"][]
}

export default function ExpectedSpendPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [monthlyBudgets, setMonthlyBudgets] = useState<MonthlyBudget[]>([])
  const [budgetSummary, setBudgetSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDebug, setShowDebug] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState<string>("")
  const [selectedBudgetFramework, setSelectedBudgetFramework] = useState<string>("60-30-10")
  const [totalIncome, setTotalIncome] = useState<number>(0)

  // Load budget data on component mount
  useEffect(() => {
    loadBudgetData()
  }, [selectedMonth])

  // Regenerate chart data when budget framework changes
  useEffect(() => {
    // Chart data will be regenerated automatically due to the generateChartData() call
  }, [selectedBudgetFramework, totalIncome, monthlyBudgets])

  const loadBudgetData = async () => {
    try {
      setLoading(true)
      setError(null)

      const month = selectedMonth || getCurrentMonth()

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

      // Load total expected income for calculating ideal budget values
      const { data: income, error: incomeError } = await getTotalExpectedIncome()
      if (incomeError) {
        console.warn("Could not load income data for budget framework:", incomeError)
      }

      // Transform the data to include empty budget_tracking array
      const transformedBudgets = (budgets || []).map(budget => ({
        ...budget,
        budget_tracking: []
      }))

      setMonthlyBudgets(transformedBudgets)
      setBudgetSummary(summary)
      setTotalIncome(income || 0)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load budget data")
      console.error("Error loading budget data:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveExpense = async (expenseData: any) => {
    console.log("Saving expense:", expenseData)
    // The modal will handle the actual saving to Supabase
    // Just close the modal and refresh the data
    setIsModalOpen(false)
    await loadBudgetData()
  }

  const getCurrentMonth = () => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  }

  const getMonthOptions = () => {
    const months = []
    const now = new Date()
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const monthName = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      months.push({ value: monthStr, label: monthName })
    }
    return months
  }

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

  // Group budgets by category
  const getBudgetsByCategory = (category: string) => {
    return monthlyBudgets.filter(budget => budget.category === category)
  }

  // Calculate total budgeted amount
  const getTotalBudgeted = () => {
    return monthlyBudgets.reduce((sum, budget) => sum + Number(budget.budgeted_amount), 0)
  }

  const chartData = generateChartData()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <SearchHero />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-green-600" />
              <p className="text-gray-600">Loading budget data...</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Debug Panel */}
        <div className="mb-6">
          <Button
            onClick={() => setShowDebug(!showDebug)}
            variant="outline"
            size="sm"
            className="mb-2"
          >
            <Info className="h-4 w-4 mr-2" />
            {showDebug ? "Hide" : "Show"} Debug Info
          </Button>
          
          {showDebug && (
            <div className="bg-gray-100 p-4 rounded-lg text-sm font-mono">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <strong>Monthly Budgets Count:</strong> {monthlyBudgets.length}
                </div>
                <div>
                  <strong>Total Budgeted:</strong> {formatCurrency(getTotalBudgeted())}
                </div>
                <div>
                  <strong>Total Expected Income:</strong> {formatCurrency(totalIncome)}
                </div>
                <div>
                  <strong>Selected Month:</strong> {selectedMonth || getCurrentMonth()}
                </div>
                <div>
                  <strong>Budget Framework:</strong> {budgetFrameworks[selectedBudgetFramework as keyof typeof budgetFrameworks].name}
                </div>
                <div>
                  <strong>Last Updated:</strong> {new Date().toLocaleString()}
                </div>
              </div>
              {error && (
                <div className="mt-2 text-red-600">
                  <strong>Error:</strong> {error}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/budget-center">
              <Button variant="outline" className="text-green-600 border-green-600 hover:bg-green-50 bg-transparent">
                <ChevronLeft className="h-4 w-4 mr-2" />
                View Budget
              </Button>
            </Link>
            <div className="flex bg-gray-100 rounded-lg p-1">
              <Link href="/budget-center/expected-income">
                <Button variant="ghost" className="px-6 py-2">
                  Expected Income
                </Button>
              </Link>
              <Button className="bg-green-600 text-white px-6 py-2 rounded-md">Expected Spend</Button>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <select 
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
            >
              {getMonthOptions().map((month) => (
                <option key={month.value} value={month.value}>
                  {month.label}
                </option>
              ))}
            </select>
            <Button
              onClick={loadBudgetData}
              variant="outline"
              size="sm"
              className="text-green-600 border-green-600 hover:bg-green-50"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
              <span className="text-red-800">{error}</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-semibold text-gray-900">
            Total budgeted expense: {formatCurrency(getTotalBudgeted())}
          </h2>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 p-0"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>

        {monthlyBudgets.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h3m-3 4h3m-6-4h.01M9 11h.01M12 11h.01M15 8h.01M9 8h.01M12 8h.01M18 21V7a2 2 0 00-2-2H8a2 2 0 00-2 2v14l4-2 4 2 4-2 4 2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No budgets set yet</h3>
            <p className="text-gray-500 mb-4">Get started by setting your monthly budget categories</p>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Set Budget
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              {/* Needs */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Needs</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getBudgetsByCategory('needs').map((budget, index) => {
                    const tracking = budget.budget_tracking?.[0]
                    const actualSpent = tracking ? Number(tracking.actual_spent) : 0
                    const change = actualSpent - Number(budget.budgeted_amount)
                    const trend = change > 0 ? "up" : change < 0 ? "down" : "neutral"
                    
                    return (
                      <div key={budget.id} className="flex items-center justify-between p-4 bg-white rounded-lg border">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={
                              budget.subcategory === 'insurance' ? "/insurance-shield-icon-green.png" :
                              budget.subcategory === 'gas' ? "/gas-flame-icon-green.png" :
                              budget.subcategory === 'healthcare' ? "/healthcare-cross-icon-blue.png" :
                              "/placeholder.svg"
                            } 
                            alt={budget.subcategory || budget.category} 
                            className="w-8 h-8" 
                          />
                          <span className="font-medium text-gray-900">{budget.subcategory || budget.category}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <div className="font-semibold text-gray-900">{formatCurrency(budget.budgeted_amount)}</div>
                            <div className="text-sm text-gray-500">
                              {change > 0 ? '+' : ''}{formatCurrency(change)}
                            </div>
                          </div>
                          {trend === "up" && <ArrowUp className="h-4 w-4 text-red-500" />}
                          {trend === "down" && <ArrowDown className="h-4 w-4 text-green-500" />}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Wants */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Wants</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getBudgetsByCategory('wants').map((budget, index) => {
                    const tracking = budget.budget_tracking?.[0]
                    const actualSpent = tracking ? Number(tracking.actual_spent) : 0
                    const change = actualSpent - Number(budget.budgeted_amount)
                    const trend = change > 0 ? "up" : change < 0 ? "down" : "neutral"
                    
                    return (
                      <div key={budget.id} className="flex items-center justify-between p-4 bg-white rounded-lg border">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={
                              budget.subcategory === 'netflix' ? "/netflix-logo-red.png" :
                              budget.subcategory === 'vacation' ? "/vacation-umbrella-icon-purple.png" :
                              "/placeholder.svg"
                            } 
                            alt={budget.subcategory || budget.category} 
                            className="w-8 h-8" 
                          />
                          <span className="font-medium text-gray-900">{budget.subcategory || budget.category}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <div className="font-semibold text-gray-900">{formatCurrency(budget.budgeted_amount)}</div>
                            <div className="text-sm text-gray-500">
                              {change > 0 ? '+' : ''}{formatCurrency(change)}
                            </div>
                          </div>
                          {trend === "up" && <ArrowUp className="h-4 w-4 text-red-500" />}
                          {trend === "down" && <ArrowDown className="h-4 w-4 text-green-500" />}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Savings */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Savings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getBudgetsByCategory('savings').map((budget, index) => {
                    const tracking = budget.budget_tracking?.[0]
                    const actualSpent = tracking ? Number(tracking.actual_spent) : 0
                    const change = actualSpent - Number(budget.budgeted_amount)
                    const trend = change > 0 ? "up" : change < 0 ? "down" : "neutral"
                    
                    return (
                      <div key={budget.id} className="flex items-center justify-between p-4 bg-white rounded-lg border">
                        <div className="flex items-center space-x-3">
                          <img 
                            src={
                              budget.subcategory === 'investment' ? "/investment-icon-blue.png" :
                              "/placeholder.svg"
                            } 
                            alt={budget.subcategory || budget.category} 
                            className="w-8 h-8" 
                          />
                          <span className="font-medium text-gray-900">{budget.subcategory || budget.category}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <div className="font-semibold text-gray-900">{formatCurrency(budget.budgeted_amount)}</div>
                            <div className="text-sm text-gray-500">
                              {change > 0 ? '+' : ''}{formatCurrency(change)}
                            </div>
                          </div>
                          {trend === "up" && <ArrowUp className="h-4 w-4 text-red-500" />}
                          {trend === "down" && <ArrowDown className="h-4 w-4 text-green-500" />}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Miscellaneous */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Miscellaneous</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getBudgetsByCategory('miscellaneous').map((budget, index) => {
                    const tracking = budget.budget_tracking?.[0]
                    const actualSpent = tracking ? Number(tracking.actual_spent) : 0
                    const change = actualSpent - Number(budget.budgeted_amount)
                    const trend = change > 0 ? "up" : change < 0 ? "down" : "neutral"
                    
                    return (
                      <div key={budget.id} className="flex items-center justify-between p-4 bg-white rounded-lg border">
                        <div className="flex items-center space-x-3">
                          <img 
                            src="/placeholder.svg" 
                            alt={budget.subcategory || budget.category} 
                            className="w-8 h-8" 
                          />
                          <span className="font-medium text-gray-900">{budget.subcategory || budget.category}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <div className="font-semibold text-gray-900">{formatCurrency(budget.budgeted_amount)}</div>
                            <div className="text-sm text-gray-500">
                              {change > 0 ? '+' : ''}{formatCurrency(change)}
                            </div>
                          </div>
                          {trend === "up" && <ArrowUp className="h-4 w-4 text-red-500" />}
                          {trend === "down" && <ArrowDown className="h-4 w-4 text-green-500" />}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Enhanced Global Budget Chart */}
            <div className="bg-white rounded-lg p-6 shadow-sm border h-fit">
              <div className="flex flex-col items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900 w-full">Budget Framework Analysis</h3>
                <div className="flex items-center space-x-4">
                  
                    <label className="text-sm font-medium text-gray-700"> Choose your Framework:</label>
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
          </div>
        )}
      </main>

      <Footer />

      <AddExpenseModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveExpense} />
    </div>
  )
}
