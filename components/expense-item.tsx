import type React from "react"
import { MoreVertical, TrendingUp, TrendingDown } from "lucide-react"

interface ExpenseItemProps {
  icon: React.ReactNode
  name: string
  amount: string
  change?: string
  trend?: "up" | "down"
  bgColor: string
}

export default function ExpenseItem({ icon, name, amount, change, trend, bgColor }: ExpenseItemProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200">
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${bgColor}`}>{icon}</div>
        <div>
          <div className="font-medium text-gray-900">{name}</div>
          <div className="text-2xl font-semibold text-gray-900">{amount}</div>
          {change && (
            <div className="flex items-center gap-1 text-sm text-gray-500">
              <span>TZS {change}</span>
              {trend === "up" ? (
                <TrendingUp className="w-3 h-3 text-red-500" />
              ) : (
                <TrendingDown className="w-3 h-3 text-green-500" />
              )}
            </div>
          )}
        </div>
      </div>
      <button className="p-2 hover:bg-gray-100 rounded-lg">
        <MoreVertical className="w-5 h-5 text-gray-400" />
      </button>
    </div>
  )
}
