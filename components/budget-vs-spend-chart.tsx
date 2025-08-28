"use client"

import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface BudgetVsSpendChartProps {
  budgetedAmount: number
  actualSpent: number
  month: string
}

const data = [
  { day: "01", budget: 500, spend: 300 },
  { day: "02", budget: 520, spend: 320 },
  { day: "03", budget: 540, spend: 350 },
  { day: "04", budget: 560, spend: 380 },
  { day: "05", budget: 580, spend: 400 },
  { day: "06", budget: 600, spend: 420 },
  { day: "07", budget: 620, spend: 450 },
  { day: "08", budget: 640, spend: 480 },
  { day: "09", budget: 660, spend: 500 },
  { day: "10", budget: 680, spend: 520 },
  { day: "11", budget: 700, spend: 540 },
  { day: "12", budget: 720, spend: 560 },
  { day: "13", budget: 740, spend: 580 },
  { day: "14", budget: 760, spend: 600 },
  { day: "15", budget: 780, spend: 620 },
  { day: "16", budget: 800, spend: 650 },
  { day: "17", budget: 820, spend: 680 },
  { day: "18", budget: 840, spend: 710 },
  { day: "19", budget: 860, spend: 740 },
  { day: "20", budget: 880, spend: 770 },
  { day: "21", budget: 900, spend: 800 },
  { day: "22", budget: 920, spend: 830 },
  { day: "23", budget: 940, spend: 860 },
  { day: "24", budget: 960, spend: 890 },
  { day: "25", budget: 980, spend: 920 },
  { day: "26", budget: 1000, spend: 950 },
  { day: "27", budget: 1020, spend: 980 },
  { day: "28", budget: 1040, spend: 1010 },
  { day: "29", budget: 1060, spend: 1040 },
  { day: "30", budget: 1080, spend: 1070 },
]

export default function BudgetVsSpendChart({ budgetedAmount, actualSpent, month }: BudgetVsSpendChartProps) {
  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 md:mb-0">Budget vs Spend</h3>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-kipesa-green border-2 border-white shadow-sm"></div>
              <span className="text-gray-700 font-medium">Budget</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-white shadow-sm"></div>
              <span className="text-gray-700 font-medium">Spend</span>
            </div>
          </div>
          <Select defaultValue={month}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={month}>{month}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#666" }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#666" }} domain={[0, 1200]} />
            <Line
              type="monotone"
              dataKey="budget"
              stroke="#309f50"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5, fill: "#309f50", stroke: "#ffffff", strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="spend"
              stroke="#ef4444"
              strokeWidth={3}
              dot={false}
              activeDot={{ r: 5, fill: "#ef4444", stroke: "#ffffff", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
