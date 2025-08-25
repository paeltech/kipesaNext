"use client"

import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Plus, ChevronLeft, Trash2 } from "lucide-react"
import Link from "next/link"
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, CartesianGrid, Tooltip } from "recharts"
import AddIncomeModal from "@/components/add-income-modal"
import { useState } from "react"

const incomeData = [
  { month: "July", salary: 900, business: 450, investment: 500 },
  { month: "August", salary: 950, business: 600, investment: 520 },
  { month: "September", salary: 1000, business: 650, investment: 465 },
]

const incomeSources = [
  {
    name: "Salary",
    amount: "TZS 1,000,000",
    icon: "/salary-briefcase-icon-green.png",
    color: "bg-green-100",
    breakdown: [
      { name: "Consultancy", amount: "TZS 250,000" },
      { name: "CTO", amount: "TZS 500,000" },
      { name: "Commission", amount: "TZS 250,000" },
    ],
  },
  {
    name: "Business",
    amount: "TZS 9,700",
    icon: "/placeholder.svg?height=40&width=40",
    color: "bg-orange-100",
    breakdown: [
      { name: "Product Sales", amount: "TZS 5,000" },
      { name: "Service Revenue", amount: "TZS 4,700" },
    ],
  },
  {
    name: "Investment",
    amount: "TZS 465,000",
    icon: "/investment-icon-blue.png",
    color: "bg-blue-100",
    breakdown: [
      { name: "Dividends", amount: "TZS 200,000" },
      { name: "Capital Gains", amount: "TZS 165,000" },
      { name: "Interest", amount: "TZS 100,000" },
    ],
  },
]

export default function ExpectedIncomePage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [hoveredCard, setHoveredCard] = useState<number | null>(null)

  const handleAddIncome = (incomeData: any) => {
    console.log("[v0] New income data:", incomeData)
    // Here you would typically add the income to your state or send to API
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
          <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
            <option>September 2023</option>
          </select>
        </div>

        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-semibold text-gray-900">Total expected income: TZS 1,474,700</h2>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 p-0"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {incomeSources.map((source, index) => (
            <div
              key={index}
              className={`${source.color} rounded-lg p-6 relative transition-all duration-300 ${
                hoveredCard === index ? "transform scale-105 shadow-lg" : ""
              }`}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <Button variant="ghost" size="sm" className="absolute top-4 right-4 text-gray-400 hover:text-red-500">
                <Trash2 className="h-4 w-4" />
              </Button>
              <div className="flex items-center space-x-3">
                <img src={source.icon || "/placeholder.svg"} alt={source.name} className="w-12 h-12" />
                <div>
                  <h3 className="font-medium text-gray-900">{source.name}</h3>
                  <p className="text-2xl font-bold text-gray-900">{source.amount}</p>
                </div>
              </div>

              {hoveredCard === index && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="space-y-2">
                    {source.breakdown.map((item, itemIndex) => (
                      <div key={itemIndex} className="flex justify-between items-center">
                        <span className="text-sm text-gray-700">{item.name}</span>
                        <span className="text-sm font-semibold text-gray-900">{item.amount}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Income flow</h3>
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
              </div>
              <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
                <option>Last 3 months</option>
              </select>
            </div>
          </div>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={incomeData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#6b7280" }} />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                  tickFormatter={(value) => `${value}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "white",
                    border: "1px solid #e5e7eb",
                    borderRadius: "8px",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                  }}
                  formatter={(value: any, name: string) => [
                    `TZS ${value},000`,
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
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>

      <Footer />

      {isModalOpen && (
        <AddIncomeModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleAddIncome} />
      )}
    </div>
  )
}
