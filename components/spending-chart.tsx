"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"
import { useState, useEffect } from "react"
import { formatCurrency } from "@/lib/utils"
import type { Database } from "@/types/database"

type Expense = Database["public"]["Tables"]["expenses"]["Row"]

interface SpendingChartProps {
  expenses: Expense[]
  selectedMonth: string
  onMonthChange: (month: string) => void
}

export function SpendingChart({ expenses, selectedMonth, onMonthChange }: SpendingChartProps) {
  const [chartData, setChartData] = useState<any[]>([])
  const [total, setTotal] = useState(0)

  // Generate chart data from expenses
  useEffect(() => {
    if (!expenses || expenses.length === 0) {
      setChartData([])
      setTotal(0)
      return
    }

    // Group expenses by category and calculate totals
    const categoryTotals: Record<string, number> = {}
    
    expenses.forEach(expense => {
      const category = expense.category || 'Other'
      if (categoryTotals[category]) {
        categoryTotals[category] += Number(expense.amount)
      } else {
        categoryTotals[category] = Number(expense.amount)
      }
    })

    // Convert to chart data format
    const colors = [
      "#7bc282", "#5d9eeb", "#74d9c7", "#ec923f", 
      "#607799", "#d67dcd", "#ecb359", "#f093fb",
      "#4facfe", "#00f2fe", "#43e97b", "#38f9d7"
    ]

    const data = Object.entries(categoryTotals).map(([category, value], index) => ({
      name: category.charAt(0).toUpperCase() + category.slice(1),
      value,
      color: colors[index % colors.length],
      percentage: 0 // Will be calculated below
    }))

    // Calculate percentages
    const totalAmount = data.reduce((sum, item) => sum + item.value, 0)
    data.forEach(item => {
      item.percentage = totalAmount > 0 ? (item.value / totalAmount) * 100 : 0
    })

    // Sort by value (descending)
    data.sort((a, b) => b.value - a.value)

    setChartData(data)
    setTotal(totalAmount)
  }, [expenses])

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

  const CustomLegend = () => {
    if (chartData.length === 0) {
      return (
        <div className="text-center text-gray-500 mt-6">
          <p>No expenses data available for this month</p>
        </div>
      )
    }

    return (
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 mt-6 max-w-sm mx-auto lg:mx-0">
        {chartData.map((entry, index) => (
          <div key={index} className="flex items-center space-x-3">
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
            <div className="flex-1 min-w-0">
              <div className="text-sm text-gray-600 truncate">{entry.name}</div>
              <div className="text-xs text-gray-400">{formatCurrency(entry.value)}</div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }: any) => {
    if (percent < 0.05) return null

    const RADIAN = Math.PI / 180
    const radius = outerRadius + 30
    const x = cx + radius * Math.cos(-midAngle * RADIAN)
    const y = cy + radius * Math.sin(-midAngle * RADIAN)

    return (
      <g>
        <rect
          x={x - 22}
          y={y - 10}
          width={44}
          height={20}
          rx={10}
          fill="rgba(0, 0, 0, 0.85)"
          filter="drop-shadow(0 2px 4px rgba(0,0,0,0.1))"
        />
        <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" className="text-xs font-semibold">
          {`${(percent * 100).toFixed(1)}%`}
        </text>
      </g>
    )
  }

  return (
    <Card className="border-0">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-left">Your spending</CardTitle>
          <Select value={selectedMonth} onValueChange={onMonthChange}>
            <SelectTrigger className="w-40">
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
        </div>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-80 text-center">
            <div className="text-gray-400 mb-4">
              <svg className="mx-auto h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No spending data</h3>
            <p className="text-gray-500">No expenses recorded for this month yet</p>
          </div>
        ) : (
          <div className="flex flex-col items-center mt-4">
            <div className="relative w-80 h-80 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomLabel}
                    outerRadius={100}
                    innerRadius={65}
                    fill="#8884d8"
                    dataKey="value"
                    strokeWidth={1}
                    stroke="#ff6b6b"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <p className="text-sm text-gray-500 mb-1">Total</p>
                <p className="text-xl font-bold text-gray-900">{formatCurrency(total)}</p>
              </div>
            </div>
            <CustomLegend />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
