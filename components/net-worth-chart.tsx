"use client"

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"

const data = [
  { name: "Fixed", value: 24.15, color: "#3b82f6" },
  { name: "Savings", value: 26.4, color: "#22c55e" },
  { name: "Current", value: 16.1, color: "#f59e0b" },
  { name: "Term", value: 16.1, color: "#6366f1" },
  { name: "Mobile Money", value: 10.25, color: "#ec4899" },
  { name: "Card", value: 7.0, color: "#8b5cf6" },
]

export default function NetWorthChart() {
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
            <div className="text-xl font-semibold text-gray-900">TZS 3,105,000</div>
          </div>
        </div>

        <div className="absolute top-4 right-4 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg font-medium shadow-lg">
          24.15%
        </div>
        <div className="absolute bottom-4 left-4 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg font-medium shadow-lg">
          26.40%
        </div>
        <div className="absolute bottom-4 right-4 bg-gray-900 text-white text-xs px-3 py-1.5 rounded-lg font-medium shadow-lg">
          16.10%
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-6">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <div
              className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
              style={{ backgroundColor: item.color }}
            ></div>
            <span className="text-sm text-gray-700 font-medium">{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
