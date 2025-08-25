"use client"

import { useState } from "react"
import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import AddBillModal from "@/components/add-bill-modal"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

const bills = [
  {
    name: "Investment",
    amount: "TZS 450,000",
    dueDate: "01/09/23",
    status: "overdue",
    icon: "/investment-icon-blue.png",
    bgColor: "bg-red-50",
    statusColor: "bg-red-500",
  },
  {
    name: "Taifa Gas",
    amount: "TZS 50,000",
    dueDate: "05/09/23",
    status: "overdue",
    icon: "/gas-flame-icon-green.png",
    bgColor: "bg-red-50",
    statusColor: "bg-red-500",
  },
  {
    name: "Vacation",
    amount: "TZS 100,000",
    dueDate: "05/09/23",
    status: "overdue",
    icon: "/vacation-umbrella-icon-purple.png",
    bgColor: "bg-red-50",
    statusColor: "bg-red-500",
  },
  {
    name: "Healthcare",
    amount: "TZS 50,000",
    dueDate: "22/09/23",
    status: "due",
    icon: "/healthcare-cross-icon-blue.png",
    bgColor: "bg-orange-50",
    statusColor: "bg-orange-500",
  },
  {
    name: "Netflix",
    amount: "TZS 20,000",
    dueDate: "22/09/23",
    status: "due",
    icon: "/netflix-logo-red.png",
    bgColor: "bg-orange-50",
    statusColor: "bg-orange-500",
  },
  {
    name: "Insurance",
    amount: "TZS 100,000",
    dueDate: "30/09/23",
    status: "upcoming",
    icon: "/insurance-shield-icon-green.png",
    bgColor: "bg-blue-50",
    statusColor: "bg-blue-500",
  },
]

export default function BillCentrePage() {
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleSaveBill = (billData: any) => {
    console.log("Saving bill:", billData)
    // Here you would typically save the bill data to your backend
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">Bill Centre</h1>
            <p className="text-gray-600">List of your linked bills</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-gray-600">Overdue</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span className="text-gray-600">Due</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-gray-600">Upcoming</span>
              </div>
            </div>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 p-0"
            >
              <Plus className="h-6 w-6" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {bills.map((bill, index) => (
            <div key={index} className={`${bill.bgColor} rounded-lg p-6 relative`}>
              <div className={`absolute top-4 right-4 w-3 h-3 ${bill.statusColor} rounded-full`}></div>
              <div className="flex items-center space-x-3 mb-4">
                <img src={bill.icon || "/placeholder.svg"} alt={bill.name} className="w-12 h-12 rounded-lg" />
                <div>
                  <h3 className="font-semibold text-gray-900">{bill.name}</h3>
                  <p className="text-2xl font-bold text-gray-900">{bill.amount}</p>
                </div>
              </div>
              <p className="text-sm text-gray-600">Due date: {bill.dueDate}</p>
            </div>
          ))}
        </div>
      </main>

      <Footer />

      <AddBillModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveBill} />
    </div>
  )
}
