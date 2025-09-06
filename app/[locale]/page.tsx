"use client"

import Header from "@/components/header"
import { SearchHero } from "@/components/search-hero"
import { CurrencyTicker } from "@/components/currency-ticker"
import MetricCard from "@/components/metric-card"
import { SpendingChart } from "@/components/spending-chart"
import { PaymentCalendar } from "@/components/payment-calendar"
import { Footer } from "@/components/footer"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2, FileText, Calendar, PieChart, RefreshCw, AlertCircle, Info } from "lucide-react"
import { useState, useEffect } from "react"
import { getFinancialAccounts } from "@/lib/actions/financial-accounts"
import { getBills } from "@/lib/actions/bills"
import { getCalendarEvents } from "@/lib/actions/calendar-events"
import { getMonthlyBudgets, getBudgetSummary } from "@/lib/actions/budgets"
import { getExpenses } from "@/lib/actions/expenses"
import { getUserProfile } from "@/lib/actions/user-profile"
import { formatCurrency } from "@/lib/utils"
import { useTranslations } from 'next-intl'
import type { Database } from "@/types/database"

type FinancialAccount = Database["public"]["Tables"]["financial_accounts"]["Row"]
type Bill = Database["public"]["Tables"]["bills"]["Row"]
type CalendarEvent = Database["public"]["Tables"]["calendar_events"]["Row"]
type MonthlyBudget = Database["public"]["Tables"]["monthly_budgets"]["Row"]
type Expense = Database["public"]["Tables"]["expenses"]["Row"]
type UserProfile = Database["public"]["Tables"]["users_profile"]["Row"]

export default function Dashboard() {
  const t = useTranslations()
  const [selectedMonth, setSelectedMonth] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDebug, setShowDebug] = useState(false)
  
  // Dashboard data state
  const [dashboardData, setDashboardData] = useState({
    financialAccounts: [] as FinancialAccount[],
    bills: [] as Bill[],
    calendarEvents: [] as CalendarEvent[],
    monthlyBudgets: [] as MonthlyBudget[],
    expenses: [] as Expense[],
    budgetSummary: null as any,
    userProfile: null as UserProfile | null,
  })

  // Load dashboard data on component mount and when month changes
  useEffect(() => {
    loadDashboardData()
  }, [selectedMonth])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)

      const month = selectedMonth || getCurrentMonth()

      // Load all dashboard data in parallel
      const [
        financialAccountsResult,
        billsResult,
        calendarEventsResult,
        monthlyBudgetsResult,
        expensesResult,
        budgetSummaryResult,
        userProfileResult
      ] = await Promise.all([
        getFinancialAccounts(),
        getBills(),
        getCalendarEvents(),
        getMonthlyBudgets(month),
        getExpenses(month),
        getBudgetSummary(month),
        getUserProfile()
      ])

      // Check for errors
      const errors = [
        financialAccountsResult.error,
        billsResult.error,
        calendarEventsResult.error,
        monthlyBudgetsResult.error,
        expensesResult.error,
        budgetSummaryResult.error,
        userProfileResult.error
      ].filter(Boolean)

      if (errors.length > 0) {
        throw new Error(`Failed to load some data: ${errors.join(', ')}`)
      }

      setDashboardData({
        financialAccounts: financialAccountsResult.data || [],
        bills: billsResult.data || [],
        calendarEvents: calendarEventsResult.data || [],
        monthlyBudgets: monthlyBudgetsResult.data || [],
        expenses: expensesResult.data || [],
        budgetSummary: budgetSummaryResult.data,
        userProfile: userProfileResult.data,
      })

    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data")
      console.error("Error loading dashboard data:", err)
    } finally {
      setLoading(false)
    }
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

  // Calculate dashboard metrics
  const getTotalBalance = () => {
    return dashboardData.financialAccounts.reduce((sum, account) => sum + Number(account.balance), 0)
  }

  const getTotalBills = () => {
    return dashboardData.bills.filter(bill => bill.status !== 'paid').length
  }

  const getOverdueBills = () => {
    const today = new Date()
    return dashboardData.bills.filter(bill => {
      const dueDate = new Date(bill.due_date)
      return dueDate < today && bill.status !== 'paid'
    }).length
  }

  const getBudgetedAmount = () => {
    return dashboardData.budgetSummary?.totalBudgeted || 0
  }

  const getAvailableBudget = () => {
    const totalExpenses = dashboardData.expenses.reduce((sum, expense) => sum + Number(expense.amount), 0)
    return Math.max(0, getBudgetedAmount() - totalExpenses)
  }

  // Get user name from user profile
  const getUserName = () => {
    if (dashboardData.userProfile?.full_name) {
      return dashboardData.userProfile.full_name
    }
    // Fallback to a generic greeting if no name is available
    return "to your financial world"
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <SearchHero />
        <CurrencyTicker />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-green-600" />
              <p className="text-gray-600">Loading dashboard data...</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <SearchHero />
      <CurrencyTicker />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Debug Panel */}
        <div className="mb-6">
          <button
            onClick={() => setShowDebug(!showDebug)}
            className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            <Info className="h-4 w-4 mr-2" />
            {showDebug ? "Hide" : "Show"} Debug Info
          </button>
          
          {showDebug && (
            <div className="mt-2 bg-gray-100 p-4 rounded-lg text-sm font-mono">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <strong>Financial Accounts:</strong> {dashboardData.financialAccounts.length}
                </div>
                <div>
                  <strong>Bills:</strong> {dashboardData.bills.length}
                </div>
                <div>
                  <strong>Calendar Events:</strong> {dashboardData.calendarEvents.length}
                </div>
                <div>
                  <strong>Monthly Budgets:</strong> {dashboardData.monthlyBudgets.length}
                </div>
                <div>
                  <strong>Expenses:</strong> {dashboardData.expenses.length}
                </div>
                <div>
                  <strong>Selected Month:</strong> {selectedMonth || getCurrentMonth()}
                </div>
                <div>
                  <strong>Total Balance:</strong> {formatCurrency(getTotalBalance())}
                </div>
                <div>
                  <strong>Budgeted Amount:</strong> {formatCurrency(getBudgetedAmount())}
                </div>
                <div>
                  <strong>User Name:</strong> {getUserName()}
                </div>
                <div>
                  <strong>User Profile:</strong> {dashboardData.userProfile ? 'Loaded' : 'Not loaded'}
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

        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome <span className="text-primary">{getUserName()}</span>,
            </h1>
            <p className="text-muted-foreground mt-1">Here&apos;s your financial overview for {selectedMonth ? getMonthOptions().find(m => m.value === selectedMonth)?.label : 'this month'}</p>
          </div>
          <div className="flex items-center space-x-3">
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select month" />
              </SelectTrigger>
              <SelectContent>
                {getMonthOptions().map((month) => (
                  <SelectItem key={month.value} value={month.value}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              onClick={loadDashboardData}
              className="inline-flex items-center px-3 py-2 text-sm font-medium text-green-600 bg-white border border-green-600 rounded-md hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
              <span className="text-red-800">{error}</span>
            </div>
          </div>
        )}

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Financial account"
            value={formatCurrency(getTotalBalance())}
            subtitle="Total available balance"
            icon={<Building2 className="h-6 w-6 text-white" />}
            iconBg="bg-chart-2"
            href="/financial-account"
          />
          <MetricCard
            title="Bill center"
            value={getTotalBills().toString()}
            subtitle="Total bills"
            icon={<FileText className="h-6 w-6 text-white" />}
            iconBg="bg-chart-3"
            href="/bill-centre"
          />
          <MetricCard
            title="Calendar"
            value={getOverdueBills().toString()}
            subtitle="Total overdue bills"
            icon={<Calendar className="h-6 w-6 text-white" />}
            iconBg="bg-chart-4"
            href="/calendar"
          />
          <MetricCard
            title="Budget center"
            value={formatCurrency(getAvailableBudget())}
            subtitle="Budgeted available balance"
            subValue={formatCurrency(getBudgetedAmount())}
            icon={<PieChart className="h-6 w-6 text-white" />}
            iconBg="bg-chart-5"
            href="/budget-center"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SpendingChart 
            expenses={dashboardData.expenses}
            selectedMonth={selectedMonth || getCurrentMonth()}
            onMonthChange={setSelectedMonth}
          />
          <PaymentCalendar 
            bills={dashboardData.bills}
            calendarEvents={dashboardData.calendarEvents}
            selectedMonth={selectedMonth || getCurrentMonth()}
            onMonthChange={setSelectedMonth}
          />
        </div>
      </main>

      <Footer />
    </div>
  )
}
