"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"

export function SpendingChart() {
  const data = [
    { name: "Food", value: 500000, color: "#7bc282", percentage: 55.56 },
    { name: "Water bill", value: 100000, color: "#5d9eeb", percentage: 11.11 },
    { name: "Phone bill", value: 100000, color: "#74d9c7", percentage: 11.11 },
    { name: "House Help", value: 100000, color: "#ec923f", percentage: 11.11 },
    { name: "Gym", value: 100000, color: "#607799", percentage: 11.11 },
    { name: "Shopping", value: 100000, color: "#d67dcd", percentage: 11.11 },
    { name: "Home", value: 100000, color: "#ecb359", percentage: 11.11 },
  ]

  const total = data.reduce((sum, item) => sum + item.value, 0)

  const CustomLegend = () => {
    return (
      <div className="grid grid-cols-2 gap-x-6 gap-y-3 mt-6 max-w-sm mx-auto lg:mx-0">
        {data.map((entry, index) => (
          <div key={index} className="flex items-center space-x-3">
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
            <span className="text-sm text-gray-600 truncate">{entry.name}</span>
          </div>
        ))}
      </div>
    )
  }

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }: any) => {
    if (percent < 0.05) return null

    const RADIAN = Math.PI / 180
    const radius = outerRadius + 30 // Moved labels further outside the chart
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
          {`${(percent * 100).toFixed(2)}%`}
        </text>
      </g>
    )
  }

  return (
    <Card className="border-0">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-left">Your spending</CardTitle>
          <Select defaultValue="september-2023">
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="september-2023">September 2023</SelectItem>
              <SelectItem value="august-2023">August 2023</SelectItem>
              <SelectItem value="july-2023">July 2023</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center mt-4">
          <div className="relative w-80 h-80 mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomLabel}
                  outerRadius={100}
                  innerRadius={65}
                  fill="#8884d8"
                  dataKey="value"
                  strokeWidth={1}
                  stroke="#ff6b6b" // Added red/pink stroke between segments
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <p className="text-sm text-gray-500 mb-1">Total</p>
              <p className="text-xl font-bold text-gray-900">TZS {total.toLocaleString()}</p>
            </div>
          </div>
          <CustomLegend />
        </div>
      </CardContent>
    </Card>
  )
}
