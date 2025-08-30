"use client"

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"

interface NetWorthChartProps {
  accounts: Array<{
    id: string
    account_name: string
    account_type: string
    balance: number
    account_breakdowns?: Array<{
      breakdown_type: string
      amount: number
    }>
  }>
  totalNetWorth: number
}

export default function NetWorthChart({ accounts, totalNetWorth }: NetWorthChartProps) {
  // Generate chart data from actual accounts
  const generateChartData = () => {
    const data: Array<{ name: string; value: number; color: string }> = []
    
    // Group accounts by type
    const accountTypes = new Map<string, { total: number; count: number }>()
    
    accounts.forEach(account => {
      const type = account.account_type
      const current = accountTypes.get(type) || { total: 0, count: 0 }
      current.total += account.balance
      current.count += 1
      accountTypes.set(type, current)
    })
    
    // Convert to chart data format
    const colors = ["#3b82f6", "#22c55e", "#f59e0b", "#6366f1", "#ec4899", "#8b5cf6", "#10b981", "#f97316"]
    let colorIndex = 0
    
    accountTypes.forEach((value, type) => {
      if (value.total > 0) {
        data.push({
          name: type.charAt(0).toUpperCase() + type.slice(1).replace('_', ' '),
          value: value.total,
          color: colors[colorIndex % colors.length]
        })
        colorIndex++
      }
    })
    
    return data
  }
  
  const data = generateChartData()
  return (
    <div className="bg-white rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Net Worth</h3>

      <div className="relative">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value">
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Center text */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-sm text-gray-600">Total</div>
            <div className="text-xl font-semibold text-gray-900">
              {totalNetWorth >= 1000000 
                ? `TZS ${(totalNetWorth / 1000000).toFixed(1)}M`
                : totalNetWorth >= 1000 
                ? `TZS ${(totalNetWorth / 1000).toFixed(1)}K`
                : `TZS ${totalNetWorth.toLocaleString()}`
              }
            </div>
          </div>
        </div>

        {/* Dynamic percentage indicators for largest segments */}
        {data.length > 0 && (
          <>
            {data[0] && (
              <div className="absolute top-4 right-4 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg font-medium shadow-lg">
                {((data[0].value / totalNetWorth) * 100).toFixed(1)}%
              </div>
            )}
            {data[1] && (
              <div className="absolute bottom-4 left-4 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg font-medium shadow-lg">
                {((data[1].value / totalNetWorth) * 100).toFixed(1)}%
              </div>
            )}
            {data[2] && (
              <div className="absolute bottom-4 right-4 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg font-medium shadow-lg">
                {((data[2].value / totalNetWorth) * 100).toFixed(1)}%
              </div>
            )}
          </>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 mt-6">
        {data.map((item, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: item.color }}
              ></div>
              <span className="text-sm text-gray-700 font-medium">{item.name}</span>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold text-gray-900">
                {item.value >= 1000000 
                  ? `${(item.value / 1000000).toFixed(1)}M`
                  : item.value >= 1000 
                  ? `${(item.value / 1000).toFixed(1)}K`
                  : item.value.toLocaleString()
                }
              </div>
              <div className="text-xs text-gray-500">
                {((item.value / totalNetWorth) * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
