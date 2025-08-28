"use client"

import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Plus, ChevronLeft, Trash2, RefreshCw, AlertCircle, Info } from "lucide-react"
import Link from "next/link"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from "recharts"
import AddIncomeModal from "@/components/add-income-modal"
import { useState, useEffect } from "react"
import { getIncomeSources, getTotalExpectedIncome, getMonthlyIncomeForMonth, deleteIncomeSource } from "@/lib/actions/income-sources"
import { formatCurrency, getIncomeFrequencyDescription, calculateMonthlyIncome } from "@/lib/utils"
import type { Database } from "@/types/database"

type IncomeSource = Database["public"]["Tables"]["income_sources"]["Row"] & {
  income_breakdowns?: Database["public"]["Tables"]["income_breakdowns"]["Row"][]
}

export default function ExpectedIncomePage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [hoveredCard, setHoveredCard] = useState<number | null>(null)
  const [incomeSources, setIncomeSources] = useState<IncomeSource[]>([])
  const [totalIncome, setTotalIncome] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDebug, setShowDebug] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState<string>("")
  const [chartTimeFilter, setChartTimeFilter] = useState<string>("6months")

  // Load income data on component mount and when month changes
  useEffect(() => {
    loadIncomeData()
  }, [selectedMonth])

  // Regenerate chart data when time filter changes
  useEffect(() => {
    // Chart data will be regenerated automatically due to the generateChartData() call
  }, [chartTimeFilter, incomeSources])

  const loadIncomeData = async () => {
    try {
      setLoading(true)
      setError(null)

      // Load income sources
      const { data: sources, error: sourcesError } = await getIncomeSources()
      if (sourcesError) {
        throw new Error(sourcesError)
      }

      // Load total income for selected month or overall
      let total: number | null = null
      let totalError: string | null = null

      if (selectedMonth) {
        const result = await getMonthlyIncomeForMonth(selectedMonth)
        total = result.data
        totalError = result.error
      } else {
        const result = await getTotalExpectedIncome()
        total = result.data
        totalError = result.error
      }

      if (totalError) {
        throw new Error(totalError)
      }

      // Filter and transform sources based on selected month
      let filteredSources = sources || []
      
      if (selectedMonth) {
        // For month-specific view, show recurring incomes + once-off incomes for that month
        filteredSources = sources?.filter(source => {
          if (source.frequency === "once-off") {
            return source.income_month === selectedMonth
          }
          return true // Show all recurring incomes
        }) || []
      }

      const transformedSources = filteredSources.map(source => ({
        ...source,
        income_breakdowns: []
      }))

      setIncomeSources(transformedSources)
      setTotalIncome(total || 0)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load income data")
      console.error("Error loading income data:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddIncome = async (incomeData: any) => {
    console.log("[v0] New income data:", incomeData)
    // The modal will handle the actual saving to Supabase
    // Just close the modal and refresh the data
    setIsModalOpen(false)
    await loadIncomeData()
  }

  const handleDeleteIncome = async (id: string) => {
    try {
      const { success, error } = await deleteIncomeSource(id)
      if (success) {
        await loadIncomeData()
      } else {
        setError(error || "Failed to delete income source")
      }
    } catch (err) {
      setError("Failed to delete income source")
      console.error("Error deleting income source:", err)
    }
  }

  // Generate chart data based on actual income creation dates
  const generateChartData = () => {
    const now = new Date()
    const data: any[] = []

    // Generate time periods based on filter
    switch (chartTimeFilter) {
      case "thisWeek":
        // Show last 7 days
        for (let i = 6; i >= 0; i--) {
          const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
          const dayStr = date.toLocaleDateString('en-US', { weekday: 'short' })
          const dateKey = date.toISOString().split('T')[0] // YYYY-MM-DD format
          data.push({
            date: dateKey,
            day: dayStr,
            salary: 0,
            business: 0,
            investment: 0,
            onceOff: 0,
            total: 0
          })
        }
        break
      
      case "thisMonth":
        // Show last 30 days
        for (let i = 29; i >= 0; i--) {
          const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
          const dayStr = date.getDate().toString()
          const dateKey = date.toISOString().split('T')[0]
          data.push({
            date: dateKey,
            day: dayStr,
            salary: 0,
            business: 0,
            investment: 0,
            onceOff: 0,
            total: 0
          })
        }
        break
      
      case "6months":
        // Show last 6 months
        for (let i = 5; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
          const monthStr = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
          const dateKey = date.toISOString().slice(0, 7) // YYYY-MM format
          data.push({
            date: dateKey,
            month: monthStr,
            salary: 0,
            business: 0,
            investment: 0,
            onceOff: 0,
            total: 0
          })
        }
        break
      
      case "12months":
        // Show last 12 months
        for (let i = 11; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
          const monthStr = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
          const dateKey = date.toISOString().slice(0, 7) // YYYY-MM format
          data.push({
            date: dateKey,
            month: monthStr,
            salary: 0,
            business: 0,
            investment: 0,
            onceOff: 0,
            total: 0
          })
        }
        break
      
      default:
        // Default to 6 months
        for (let i = 5; i >= 0; i--) {
          const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
          const monthStr = date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
          const dateKey = date.toISOString().slice(0, 7)
          data.push({
            date: dateKey,
            month: monthStr,
            salary: 0,
            business: 0,
            investment: 0,
            onceOff: 0,
            total: 0
          })
        }
    }

    // Process income sources and place them at their actual creation dates
    incomeSources.forEach(source => {
      const sourceDate = new Date(source.created_at)
      let targetPeriod: any = null

      if (chartTimeFilter === "thisWeek" || chartTimeFilter === "thisMonth") {
        // For daily views, find the exact day
        const sourceDateKey = sourceDate.toISOString().split('T')[0]
        targetPeriod = data.find(period => period.date === sourceDateKey)
      } else {
        // For monthly views, find the month
        const sourceDateKey = sourceDate.toISOString().slice(0, 7)
        targetPeriod = data.find(period => period.date === sourceDateKey)
      }

      if (targetPeriod) {
        // Add the actual income amount to the appropriate category
        if (source.source_type === 'salary') {
          targetPeriod.salary += source.amount
        } else if (source.source_type === 'business') {
          targetPeriod.business += source.amount
        } else if (source.source_type === 'investment') {
          targetPeriod.investment += source.amount
        }

        // Update total for this period
        targetPeriod.total += source.amount
      }
    })

    return data
  }

  // Generate chart data whenever income sources or time filter changes
  const chartData = generateChartData()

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

  // Check if loading
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <SearchHero />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-green-600" />
              <p className="text-gray-600">Loading income data...</p>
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
                  <strong>Income Sources Count:</strong> {incomeSources.length}
                </div>
                <div>
                  <strong>Total Income:</strong> {formatCurrency(totalIncome)}
                </div>
                <div>
                  <strong>Selected Month:</strong> {selectedMonth || getCurrentMonth()}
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
              <Button className="bg-green-600 text-white px-6 py-2 rounded-md">Expected Income</Button>
              <Link href="/budget-center/expected-spend">
                <Button variant="ghost" className="px-6 py-2">
                  Expected Spend
                </Button>
              </Link>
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
              onClick={loadIncomeData}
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
            Total expected income: {formatCurrency(totalIncome)}
          </h2>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 p-0"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>

        {incomeSources.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No income sources yet</h3>
            <p className="text-gray-500 mb-4">Get started by adding your first income source</p>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Income Source
            </Button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {incomeSources.map((source, index) => (
                <div
                  key={source.id}
                  className={`${
                    source.source_type === 'salary' ? 'bg-green-100' :
                    source.source_type === 'business' ? 'bg-orange-100' :
                    'bg-blue-100'
                  } rounded-lg p-6 relative transition-all duration-300 ${
                    hoveredCard === index ? "transform scale-105 shadow-lg" : ""
                  }`}
                  onMouseEnter={() => setHoveredCard(index)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="absolute top-4 right-4 text-gray-400 hover:text-red-500"
                    onClick={() => handleDeleteIncome(source.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <div className="flex items-center space-x-3">
                    <img 
                      src={
                        source.source_type === 'salary' ? "/salary-briefcase-icon-green.png" :
                        source.source_type === 'business' ? "/placeholder.svg" :
                        "/investment-icon-blue.png"
                      } 
                      alt={source.source_name} 
                      className="w-12 h-12" 
                    />
                    <div>
                      <h3 className="font-medium text-gray-900">{source.source_name}</h3>
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(source.computed_monthly_amount || calculateMonthlyIncome(source.amount, source.frequency))}
                      </p>
                      <p className="text-sm text-gray-600">
                        {getIncomeFrequencyDescription(source.frequency, source.amount, source.income_month)}
                      </p>
                    </div>
                  </div>

                  {hoveredCard === index && source.income_breakdowns && source.income_breakdowns.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="space-y-2">
                        {source.income_breakdowns.map((breakdown, itemIndex) => (
                          <div key={itemIndex} className="flex justify-between items-center">
                            <span className="text-sm text-gray-700">{breakdown.breakdown_name}</span>
                            <span className="text-sm font-semibold text-gray-900">{formatCurrency(breakdown.amount)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Debug Information */}
            {showDebug && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertCircle className="h-5 w-5 text-yellow-600" />
                  <h3 className="font-medium text-yellow-800">Debug Information</h3>
                </div>
                <div className="space-y-2 text-sm text-yellow-700">
                  <p><strong>Selected Month:</strong> {selectedMonth || "None"}</p>
                  <p><strong>Total Income:</strong> {formatCurrency(totalIncome)}</p>
                  <p><strong>Income Sources Count:</strong> {incomeSources.length}</p>
                  <p><strong>Chart Time Filter:</strong> {chartTimeFilter}</p>
                  <p><strong>Chart Data Points:</strong> {chartData.length}</p>
                  <p><strong>Chart Data Sample:</strong></p>
                  <pre className="bg-white p-2 rounded text-xs overflow-auto max-h-40">
                    {JSON.stringify(chartData.slice(0, 3), null, 2)}
                  </pre>
                </div>
              </div>
            )}

            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900">
                  Income flow - {chartTimeFilter === "thisWeek" ? "This Week" : 
                                 chartTimeFilter === "thisMonth" ? "This Month" : 
                                 chartTimeFilter === "6months" ? "Last 6 Months" : 
                                 chartTimeFilter === "12months" ? "Last 12 Months" : "Income Flow"}
                </h3>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-gray-600">Salary</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                      <span className="text-gray-600">Business</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-gray-600">Investment</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                      <span className="text-gray-600">Once-off</span>
                    </div>
                  </div>
                  <select 
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    value={chartTimeFilter}
                    onChange={(e) => setChartTimeFilter(e.target.value)}
                  >
                    <option value="thisWeek">This Week</option>
                    <option value="thisMonth">This Month</option>
                    <option value="6months">Last 6 Months</option>
                    <option value="12months">Last 12 Months</option>
                  </select>
                </div>
              </div>

              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis 
                      dataKey={chartTimeFilter === "thisWeek" || chartTimeFilter === "thisMonth" ? "day" : "month"} 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fontSize: 12, fill: "#6b7280" }} 
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#6b7280" }}
                      tickFormatter={(value) => `${Math.round(value / 1000)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "white",
                        border: "1px solid #e5e7eb",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                      }}
                      formatter={(value: any, name: string) => [
                        `TZS ${Math.round(value).toLocaleString()}`,
                        name.charAt(0).toUpperCase() + name.slice(1),
                      ]}
                      labelStyle={{ color: "#374151", fontWeight: "medium" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="salary"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ fill: "#10b981", strokeWidth: 2, r: 5 }}
                      activeDot={{ r: 7, stroke: "#10b981", strokeWidth: 2, fill: "white" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="business"
                      stroke="#f59e0b"
                      strokeWidth={3}
                      dot={{ fill: "#f59e0b", strokeWidth: 2, r: 5 }}
                      activeDot={{ r: 7, stroke: "#f59e0b", strokeWidth: 2, fill: "white" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="investment"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      dot={{ fill: "#3b82f6", strokeWidth: 2, r: 5 }}
                      activeDot={{ r: 7, stroke: "#3b82f6", strokeWidth: 2, fill: "white" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="onceOff"
                      stroke="#8b5cf6"
                      strokeWidth={3}
                      dot={{ fill: "#8b5cf6", strokeWidth: 2, r: 5 }}
                      activeDot={{ r: 7, stroke: "#8b5cf6", strokeWidth: 2, fill: "white" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </main>

      <Footer />

      {isModalOpen && (
        <AddIncomeModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleAddIncome} />
      )}
    </div>
  )
}
