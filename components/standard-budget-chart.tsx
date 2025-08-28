"use client"

import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts"

interface StandardBudgetChartProps {
  month: string
}

const data = [
  {
    category: "Needs",
    ideal: 350,
    budgeted: 400,
    actual: 380,
  },
  {
    category: "Wants",
    ideal: 200,
    budgeted: 250,
    actual: 220,
  },
  {
    category: "Savings",
    ideal: 150,
    budgeted: 180,
    actual: 160,
  },
]

export default function StandardBudgetChart({ month }: StandardBudgetChartProps) {
  return (
    <div>
      <h3 className="text-lg font-semibold text-gray-900 mb-6">Standard global budget for {month}</h3>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#666" }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#666" }} domain={[0, 500]} />
            <Bar dataKey="ideal" fill="#309f50" radius={[2, 2, 0, 0]} />
            <Bar dataKey="budgeted" fill="#1f2937" radius={[2, 2, 0, 0]} />
            <Bar dataKey="actual" fill="#84cc16" radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 mt-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-kipesa-green"></div>
          <span className="text-gray-600">Ideal value</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-gray-800"></div>
          <span className="text-gray-600">Budgeted Value</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-lime-500"></div>
          <span className="text-gray-600">Actual value</span>
        </div>
      </div>
    </div>
  )
}
