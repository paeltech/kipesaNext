"use client"

import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Plus, MoreVertical, Edit, Trash2 } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useState } from "react"

const bankAccounts = [
  {
    name: "Azania",
    amount: "TZS 750,000",
    logo: "/azania-bank-logo-blue.png",
    details: [
      { type: "Fixed", amount: "TZS 300,000" },
      { type: "Savings", amount: "TZS 250,000" },
      { type: "Current", amount: "TZS 200,000" },
    ],
  },
  {
    name: "CRDB",
    amount: "TZS 400,000",
    logo: "/crdb-bank-logo-green.png",
    details: [
      { type: "Fixed", amount: "TZS 200,000" },
      { type: "Savings", amount: "TZS 150,000" },
      { type: "Current", amount: "TZS 50,000" },
    ],
  },
  {
    name: "DTB",
    amount: "TZS 300,000",
    logo: "/dtb-bank-logo-red.png",
    details: [
      { type: "Fixed", amount: "TZS 150,000" },
      { type: "Savings", amount: "TZS 100,000" },
      { type: "Current", amount: "TZS 50,000" },
    ],
  },
  {
    name: "NCBA",
    amount: "TZS 82,000",
    logo: "/ncba-bank-logo-black.png",
    details: [
      { type: "Fixed", amount: "TZS 40,000" },
      { type: "Savings", amount: "TZS 30,000" },
      { type: "Current", amount: "TZS 12,000" },
    ],
  },
  {
    name: "Absa",
    amount: "TZS 605,000",
    logo: "/absa-bank-logo-red-circle.png",
    details: [
      { type: "Fixed", amount: "TZS 300,000" },
      { type: "Savings", amount: "TZS 200,000" },
      { type: "Current", amount: "TZS 105,000" },
    ],
  },
  {
    name: "Ecobank",
    amount: "TZS 848,000",
    logo: "/ecobank-logo-blue.png",
    details: [
      { type: "Fixed", amount: "TZS 400,000" },
      { type: "Savings", amount: "TZS 300,000" },
      { type: "Current", amount: "TZS 148,000" },
    ],
  },
]

const mobileAccounts = [
  { name: "Halopesa", amount: "TZS 100,000", logo: "/halopesa-logo-orange.png" },
  { name: "M-PESA", amount: "TZS 20,000", logo: "/mpesa-logo-red.png" },
]

const netWorthData = [
  { name: "Fixed", value: 24.5, color: "#3b82f6" },
  { name: "Savings", value: 26.4, color: "#10b981" },
  { name: "Salary", value: 16.1, color: "#8b5cf6" },
  { name: "Current", value: 16.1, color: "#f59e0b" },
  { name: "Term", value: 8.5, color: "#6366f1" },
  { name: "Mobile Money", value: 4.2, color: "#ec4899" },
  { name: "Card", value: 4.2, color: "#14b8a6" },
]

export default function FinancialAccountPage() {
  const [hoveredAccount, setHoveredAccount] = useState<number | null>(null)

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">Financial Account</h1>
            <p className="text-gray-600">List of your linked financial accounts</p>
          </div>
          <Button className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 p-0">
            <Plus className="h-6 w-6" />
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Bank Accounts */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Bank account</h2>
              <div className="space-y-3">
                {bankAccounts.map((account, index) => (
                  <div
                    key={index}
                    className="relative"
                    onMouseEnter={() => setHoveredAccount(index)}
                    onMouseLeave={() => setHoveredAccount(null)}
                  >
                    <div className="bg-white rounded-lg p-4 flex items-center justify-between shadow-sm border transition-all duration-200 hover:shadow-md">
                      <div className="flex items-center space-x-3">
                        <img
                          src={account.logo || "/placeholder.svg"}
                          alt={account.name}
                          className="w-10 h-10 rounded-lg"
                        />
                        <span className="font-medium text-gray-900">{account.name}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-semibold text-gray-900">{account.amount}</span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="p-1">
                              <MoreVertical className="h-4 w-4 text-gray-400" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-32">
                            <DropdownMenuItem className="flex items-center space-x-2">
                              <Edit className="h-4 w-4" />
                              <span>Edit</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem className="flex items-center space-x-2 text-red-600">
                              <Trash2 className="h-4 w-4" />
                              <span>Delete</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>

                    {hoveredAccount === index && (
                      <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-white rounded-lg shadow-lg border p-4 space-y-3">
                        {account.details.map((detail, detailIndex) => (
                          <div key={detailIndex} className="flex items-center justify-between py-2">
                            <span className="font-medium text-gray-700">{detail.type}</span>
                            <div className="flex items-center space-x-3">
                              <span className="font-semibold text-gray-900">{detail.amount}</span>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="p-1">
                                    <MoreVertical className="h-4 w-4 text-gray-400" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-32">
                                  <DropdownMenuItem className="flex items-center space-x-2">
                                    <Edit className="h-4 w-4" />
                                    <span>Edit</span>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem className="flex items-center space-x-2 text-red-600">
                                    <Trash2 className="h-4 w-4" />
                                    <span>Delete</span>
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Mobile money</h2>
              <div className="space-y-3">
                {mobileAccounts.map((account, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-lg p-4 flex items-center justify-between shadow-sm border"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={account.logo || "/placeholder.svg"}
                        alt={account.name}
                        className="w-10 h-10 rounded-lg"
                      />
                      <span className="font-medium text-gray-900">{account.name}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="font-semibold text-gray-900">{account.amount}</span>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="p-1">
                            <MoreVertical className="h-4 w-4 text-gray-400" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-32">
                          <DropdownMenuItem className="flex items-center space-x-2">
                            <Edit className="h-4 w-4" />
                            <span>Edit</span>
                          </DropdownMenuItem>
                          <DropdownMenuItem className="flex items-center space-x-2 text-red-600">
                            <Trash2 className="h-4 w-4" />
                            <span>Delete</span>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Net Worth Chart */}
          <div className="bg-white rounded-lg p-6 shadow-sm border h-fit">
            <h2 className="text-lg font-medium text-gray-900 mb-6">Net Worth</h2>
            <div className="relative w-48 h-48 mx-auto mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="80" fill="none" stroke="#f3f4f6" strokeWidth="20" />
                {netWorthData.map((item, index) => {
                  const total = netWorthData.reduce((sum, d) => sum + d.value, 0)
                  const percentage = (item.value / total) * 100
                  const circumference = 2 * Math.PI * 80
                  const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`
                  const previousPercentages = netWorthData.slice(0, index).reduce((sum, d) => sum + d.value, 0)
                  const strokeDashoffset = -((previousPercentages / total) * circumference)

                  return (
                    <circle
                      key={index}
                      cx="100"
                      cy="100"
                      r="80"
                      fill="none"
                      stroke={item.color}
                      strokeWidth="20"
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      className="transition-all duration-300"
                    />
                  )
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-sm text-gray-600">Total</span>
                <span className="text-lg font-semibold text-gray-900">TZS 3,105,000</span>
              </div>
              <div className="absolute top-2 right-8 bg-gray-800 text-white text-xs px-2 py-1 rounded">24.5%</div>
              <div className="absolute bottom-8 left-2 bg-gray-800 text-white text-xs px-2 py-1 rounded">26.4%</div>
              <div className="absolute bottom-2 right-12 bg-gray-800 text-white text-xs px-2 py-1 rounded">16.1%</div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              {netWorthData.map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: item.color }}></div>
                  <span className="text-gray-600">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
