"use client"

import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Plus, ChevronLeft, ArrowUp, ArrowDown } from "lucide-react"
import Link from "next/link"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Legend } from "recharts"
import AddExpenseModal from "@/components/add-expense-modal"
import { useState } from "react"

const budgetData = [
  { category: "Needs", ideal: 700, budgeted: 350, actual: 300 },
  { category: "Wants", ideal: 450, budgeted: 250, actual: 200 },
  { category: "Savings", ideal: 550, budgeted: 300, actual: 150 },
]

const expenseCategories = {
  needs: [
    {
      name: "Insurance",
      amount: "TZS 100,000",
      change: "TZS 0",
      trend: "down",
      icon: "/insurance-shield-icon-green.png",
    },
    { name: "Taifa gas", amount: "TZS 50,000", change: "TZS 0", trend: "down", icon: "/gas-flame-icon-green.png" },
    {
      name: "Water bill",
      amount: "TZS 50,000",
      change: "TZS 50,000",
      trend: "neutral",
      icon: "/placeholder.svg?height=32&width=32",
    },
    {
      name: "Phone bill",
      amount: "TZS 20,000",
      change: "TZS 50,000",
      trend: "up",
      icon: "/placeholder.svg?height=32&width=32",
    },
    {
      name: "Healthcare",
      amount: "TZS 50,000",
      change: "TZS 0",
      trend: "down",
      icon: "/healthcare-cross-icon-blue.png",
    },
    {
      name: "Food",
      amount: "TZS 50,000",
      change: "TZS 50,000",
      trend: "neutral",
      icon: "/placeholder.svg?height=32&width=32",
    },
  ],
  wants: [
    {
      name: "House Help",
      amount: "TZS 50,000",
      change: "TZS 50,000",
      trend: "neutral",
      icon: "/placeholder.svg?height=32&width=32",
    },
    {
      name: "Gym",
      amount: "TZS 100,000",
      change: "TZS 100,000",
      trend: "neutral",
      icon: "/placeholder.svg?height=32&width=32",
    },
    { name: "Netflix", amount: "TZS 20,000", change: "TZS 0", trend: "down", icon: "/netflix-logo-red.png" },
    {
      name: "Vacation",
      amount: "TZS 100,000",
      change: "TZS 0",
      trend: "down",
      icon: "/vacation-umbrella-icon-purple.png",
    },
  ],
  savings: [
    { name: "Investment", amount: "TZS 450,000", change: "TZS 0", trend: "down", icon: "/investment-icon-blue.png" },
    {
      name: "Home",
      amount: "TZS 100,000",
      change: "TZS 100,000",
      trend: "neutral",
      icon: "/placeholder.svg?height=32&width=32",
    },
  ],
  miscellaneous: [
    {
      name: "Shopping",
      amount: "TZS 0",
      change: "TZS 500,000",
      trend: "up",
      icon: "/placeholder.svg?height=32&width=32",
    },
  ],
}

export default function ExpectedSpendPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleSaveExpense = (expenseData: any) => {
    console.log("Saving expense:", expenseData)
    // Here you would typically save the expense data to your backend
  }

  const renderExpenseItem = (item: any, index: number) => (
    <div key={index} className="flex items-center justify-between p-4 bg-white rounded-lg border">
      <div className="flex items-center space-x-3">
        <img src={item.icon || "/placeholder.svg"} alt={item.name} className="w-8 h-8" />
        <span className="font-medium text-gray-900">{item.name}</span>
      </div>
      <div className="flex items-center space-x-4">
        <div className="text-right">
          <div className="font-semibold text-gray-900">{item.amount}</div>
          <div className="text-sm text-gray-500">{item.change}</div>
        </div>
        {item.trend === "up" && <ArrowUp className="h-4 w-4 text-red-500" />}
        {item.trend === "down" && <ArrowDown className="h-4 w-4 text-green-500" />}
      </div>
    </div>
  )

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
              <Link href="/budget-center/expected-income">
                <Button variant="ghost" className="px-6 py-2">
                  Expected Income
                </Button>
              </Link>
              <Button className="bg-green-600 text-white px-6 py-2 rounded-md">Expected Spend</Button>
            </div>
          </div>
          <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm">
            <option>September 2023</option>
          </select>
        </div>

        <div className="flex items-center justify-between mb-8">
          <h2 className="text-xl font-semibold text-gray-900">Total budgeted expense: TZS 1,140,000</h2>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 p-0"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Needs */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Needs</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {expenseCategories.needs.map(renderExpenseItem)}
              </div>
            </div>

            {/* Wants */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Wants</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {expenseCategories.wants.map(renderExpenseItem)}
              </div>
            </div>

            {/* Savings */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Savings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {expenseCategories.savings.map(renderExpenseItem)}
              </div>
            </div>

            {/* Miscellaneous */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Miscellaneous</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {expenseCategories.miscellaneous.map(renderExpenseItem)}
              </div>
            </div>
          </div>

          {/* Standard Global Budget Chart */}
          <div className="bg-white rounded-lg p-6 shadow-sm border h-fit">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Standard global budget</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetData} barCategoryGap="20%">
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Legend />
                  <Bar dataKey="ideal" fill="#10b981" name="Ideal value" />
                  <Bar dataKey="budgeted" fill="#374151" name="Budgeted Value" />
                  <Bar dataKey="actual" fill="#84cc16" name="Actual value" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      <AddExpenseModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveExpense} />
    </div>
  )
}
