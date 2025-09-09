"use client"

import { useEffect, useState } from "react"
import Header from "@/components/header"
import { SearchHero } from "@/components/search-hero"
import { Footer } from "@/components/footer"
import MetricCard from "@/components/metric-card"
import { SpendingChart } from "@/components/spending-chart"
import BudgetVsSpendChart from "@/components/budget-vs-spend-chart"
import EnhancedBudgetChart from "@/components/enhanced-budget-chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Plus, Building2, CreditCard, Wallet, PiggyBank, AlertCircle, Loader2 } from "lucide-react"
import { getBudgetSummary } from "@/lib/actions/budgets"
import { getTotalExpectedIncome, getIncomeSources } from "@/lib/actions/income-sources"
import { getUnifiedTransactionSummary } from "@/lib/actions/unified-transactions"
import { formatCurrency, getCurrentMonth, getPreviousMonth } from "@/lib/utils"
import { BalanceCard, BudgetCard } from "@/components/ui/financial-card"
import { useTranslations } from 'next-intl'

export default function BudgetCenter() {
  const t = useTranslations('common')
  const [globalFilter, setGlobalFilter] = useState<string>("current")
  const [budgetData, setBudgetData] = useState<any>(null)
  const [incomeData, setIncomeData] = useState<any>(null)
  const [expenseData, setExpenseData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [debugInfo, setDebugInfo] = useState<any>(null)

  useEffect(() => {
    loadBudgetData()
  }, [globalFilter])

  const loadBudgetData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log("🔄 Loading budget data for filter:", globalFilter)
      
      // Determine the month to use based on global filter
      let targetMonth = getCurrentMonth()
      if (globalFilter === "previous") {
        targetMonth = getPreviousMonth()
      } else if (globalFilter === "next") {
        // Calculate next month
        const current = new Date()
        const nextMonth = new Date(current.getFullYear(), current.getMonth() + 1, 1)
        targetMonth = `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}`
      }
      
      // Load all data in parallel
      const [budgetResult, incomeResult, expenseResult, incomeSourcesResult] = await Promise.all([
        getBudgetSummary(targetMonth),
        getTotalExpectedIncome(),
        getUnifiedTransactionSummary(targetMonth),
        getIncomeSources()
      ])

      console.log("📊 Budget result:", budgetResult)
      console.log("💰 Income result:", incomeResult)
      console.log("💸 Expense result:", expenseResult)

      if (budgetResult.error) {
        throw new Error(`Failed to load budget data: ${budgetResult.error}`)
      }

      if (incomeResult.error) {
        throw new Error(`Failed to load income data: ${incomeResult.error}`)
      }

      if (expenseResult.error) {
        throw new Error(`Failed to load expense data: ${expenseResult.error}`)
      }

      // Calculate total income including one-off incomes for the target month
      let totalIncomeWithOneOff = incomeResult.data || 0
      if (incomeSourcesResult.data) {
        const oneOffIncomes = incomeSourcesResult.data.filter((source: any) => 
          source.frequency === 'once-off' && 
          source.income_month === targetMonth
        )
        const oneOffTotal = oneOffIncomes.reduce((sum: number, source: any) => sum + (source.amount || 0), 0)
        totalIncomeWithOneOff += oneOffTotal
      }

      setBudgetData(budgetResult.data)
      setIncomeData(totalIncomeWithOneOff)
      setExpenseData(expenseResult.data?.total_expenses || 0)
      
      // Set debug info
      setDebugInfo({
        globalFilter,
        targetMonth,
        budgetData: budgetResult.data,
        incomeData: totalIncomeWithOneOff,
        originalIncome: incomeResult.data,
        expenseData: expenseResult.data,
        oneOffIncomes: incomeSourcesResult.data ? incomeSourcesResult.data.filter((source: any) => 
          source.frequency === 'once-off' && 
          source.income_month === targetMonth
        ) : [],
        timestamp: new Date().toISOString(),
        allResults: { budgetResult, incomeResult, expenseResult, incomeSourcesResult }
      })

      console.log("✅ Budget data loaded successfully")
      console.log("📈 Total budgeted:", budgetResult.data?.totalBudgeted || 0)
      console.log("💰 Total income:", incomeResult.data || 0)
      console.log("💸 Total expenses:", expenseResult.data || 0)

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : t('unknownError')
      console.error("❌ Error loading budget data:", err)
      setError(errorMessage)
      setDebugInfo({
        error: errorMessage,
        globalFilter,
        timestamp: new Date().toISOString(),
        stack: err instanceof Error ? err.stack : undefined
      })
    } finally {
      setLoading(false)
    }
  }

  const getMonthOptions = () => {
    const months = []
    const currentDate = new Date()
    
    for (let i = 0; i < 12; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1)
      const monthKey = date.toISOString().slice(0, 7)
      const monthLabel = date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long' 
      })
      months.push({ key: monthKey, label: monthLabel })
    }
    
    return months
  }

  const calculateBudgetedReserves = () => {
    if (!incomeData || !budgetData) return 0
    return (incomeData || 0) - (budgetData?.totalBudgeted || 0)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <SearchHero />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Budget Data</h2>
              <p className="text-gray-600">Please wait while we fetch your budget information...</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <SearchHero />
        <main className="container mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <AlertCircle className="h-6 w-6 text-red-600 mr-2" />
              <h2 className="text-lg font-semibold text-red-800">Error Loading Budget Data</h2>
            </div>
            <p className="text-red-700 mb-4">{error}</p>
            <Button onClick={loadBudgetData} className="bg-red-600 hover:bg-red-700">
              Try Again
            </Button>
            
            {debugInfo && (
              <details className="mt-4">
                <summary className="text-sm text-red-600 cursor-pointer">Debug Information</summary>
                <pre className="mt-2 text-xs bg-red-100 p-3 rounded overflow-auto">
                  {JSON.stringify(debugInfo, null, 2)}
                </pre>
              </details>
            )}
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

      <main className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Budget Centre</h1>
            <p className="text-gray-600">Manage your finances</p>
          </div>
          <Button className="rounded-full w-12 h-12 p-0 mt-4 md:mt-0 self-end md:self-auto">
            <Plus className="h-6 w-6" />
          </Button>
        </div>

        {/* Global Filter */}
        <div className="mb-8">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium text-gray-700">Time Period:</label>
            <Select value={globalFilter} onValueChange={setGlobalFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="previous">Previous Month</SelectItem>
                <SelectItem value="current">Current Month</SelectItem>
                <SelectItem value="next">Next Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Debug Information Panel */}
        {debugInfo && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <details>
              <summary className="text-sm font-medium text-blue-800 cursor-pointer">
                🔍 Debug Information (Click to expand)
              </summary>
              <div className="mt-2 text-sm text-blue-700">
                <p><strong>Global Filter:</strong> {globalFilter}</p>
                <p><strong>Target Month:</strong> {debugInfo?.targetMonth || "N/A"}</p>
                <p><strong>Total Budgeted:</strong> {formatCurrency(budgetData?.totalBudgeted || 0)}</p>
                <p><strong>Total Income (with one-off):</strong> {formatCurrency(incomeData || 0)}</p>
                <p><strong>Original Income:</strong> {formatCurrency(debugInfo?.originalIncome || 0)}</p>
                <p><strong>One-off Incomes:</strong> {debugInfo?.oneOffIncomes?.length || 0} sources</p>
                <p><strong>Total Expenses:</strong> {formatCurrency(expenseData || 0)}</p>
                <p><strong>Last Updated:</strong> {new Date(debugInfo.timestamp).toLocaleString()}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer">Raw Data</summary>
                  <pre className="mt-2 text-xs bg-blue-100 p-2 rounded overflow-auto">
                    {JSON.stringify(debugInfo, null, 2)}
                  </pre>
                </details>
              </div>
            </details>
          </div>
        )}

        {/* Metrics and Illustration Section */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricCard
              title={t('expectedIncome')}
              value={formatCurrency(incomeData || 0)}
              subtitle="EDIT"
              icon={<Building2 className="h-6 w-6" />}
              bgColor="bg-blue-100"
              iconColor="text-blue-600"
            />
            <MetricCard
              title={t('budgetedExpense')}
              value={formatCurrency(budgetData?.totalBudgeted || 0)}
              subtitle="EDIT"
              icon={<Wallet className="h-6 w-6" />}
              bgColor="bg-green-100"
              iconColor="text-green-600"
            />
            <MetricCard
              title={t('actualExpense')}
              value={formatCurrency(expenseData || 0)}
              subtitle=""
              icon={<CreditCard className="h-6 w-6" />}
              bgColor="bg-orange-100"
              iconColor="text-orange-600"
            />
          </div>
          <div className="flex flex-col gap-6">
            <MetricCard
              title={t('budgetedReserves')}
              value={formatCurrency(calculateBudgetedReserves())}
              subtitle=""
              icon={<PiggyBank className="h-6 w-6" />}
              bgColor="bg-purple-100"
              iconColor="text-purple-600"
            />
          </div>
        </div>

        {/* Budget vs Spend Chart */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <BudgetVsSpendChart 
            budgetedAmount={budgetData?.totalBudgeted || 0}
            actualSpent={expenseData || 0}
            month={debugInfo?.targetMonth || getCurrentMonth()}
          />
        </div>

        {/* Bottom Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <SpendingChart 
              expenses={[]} // Pass empty array for now since we don't have expenses data in this page
              selectedMonth={debugInfo?.targetMonth || getCurrentMonth()}
              onMonthChange={() => {}} // No-op since we're using global filter
            />
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <EnhancedBudgetChart 
              month={debugInfo?.targetMonth || getCurrentMonth()} 
              totalIncome={incomeData || 0}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
