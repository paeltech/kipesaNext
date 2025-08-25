"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Calendar, ChevronDown } from "lucide-react"

interface AddExpenseModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (expenseData: any) => void
}

export default function AddExpenseModal({ isOpen, onClose, onSave }: AddExpenseModalProps) {
  const [formData, setFormData] = useState({
    service: "",
    accountNumber: "",
    amount: "",
    repeatTime: "",
    repeatEvery: "",
    dayOfMonth: "",
    ends: "never",
    endDate: "",
    endAfter: "",
    expenseCategory: "",
    addAsBill: false,
  })

  const handleSave = () => {
    onSave(formData)
    onClose()
    // Reset form
    setFormData({
      service: "",
      accountNumber: "",
      amount: "",
      repeatTime: "",
      repeatEvery: "",
      dayOfMonth: "",
      ends: "never",
      endDate: "",
      endAfter: "",
      expenseCategory: "",
      addAsBill: false,
    })
  }

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-green-600 text-white p-4 rounded-t-lg flex items-center justify-between">
          <h2 className="text-lg font-semibold">Add Expense</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Content */}
        <div className="p-6 space-y-4">
          {/* Service Dropdown */}
          <div className="relative">
            <select
              value={formData.service}
              onChange={(e) => handleInputChange("service", e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-700 appearance-none pr-10"
            >
              <option value="">Service</option>
              <option value="utilities">Utilities</option>
              <option value="insurance">Insurance</option>
              <option value="subscription">Subscription</option>
              <option value="food">Food</option>
              <option value="transportation">Transportation</option>
              <option value="entertainment">Entertainment</option>
              <option value="healthcare">Healthcare</option>
              <option value="other">Other</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Account Number */}
          <input
            type="text"
            placeholder="Account number"
            value={formData.accountNumber}
            onChange={(e) => handleInputChange("accountNumber", e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />

          {/* Amount */}
          <input
            type="text"
            placeholder="Amount"
            value={formData.amount}
            onChange={(e) => handleInputChange("amount", e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg"
          />

          {/* Recurrence Rule */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-gray-700">Recurrence Rule</h3>

            <div className="grid grid-cols-2 gap-4">
              {/* Repeat Time */}
              <div className="relative">
                <select
                  value={formData.repeatTime}
                  onChange={(e) => handleInputChange("repeatTime", e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-700 appearance-none pr-8"
                >
                  <option value="">Repeat time</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>

              {/* Repeat Every */}
              <div className="relative">
                <select
                  value={formData.repeatEvery}
                  onChange={(e) => handleInputChange("repeatEvery", e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-700 appearance-none pr-8"
                >
                  <option value="">Repeat every</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="6">6</option>
                  <option value="12">12</option>
                </select>
                <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
              </div>
            </div>

            {/* Select Day of Month */}
            <div className="relative">
              <input
                type="text"
                placeholder="Select day of month"
                value={formData.dayOfMonth}
                onChange={(e) => handleInputChange("dayOfMonth", e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg pr-10"
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>

          {/* Ends */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-700">Ends</h3>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="ends"
                  value="never"
                  checked={formData.ends === "never"}
                  onChange={(e) => handleInputChange("ends", e.target.value)}
                  className="text-green-600"
                />
                <span className="text-sm text-gray-700">Never</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="ends"
                  value="on"
                  checked={formData.ends === "on"}
                  onChange={(e) => handleInputChange("ends", e.target.value)}
                  className="text-green-600"
                />
                <span className="text-sm text-gray-700">On</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="ends"
                  value="after"
                  checked={formData.ends === "after"}
                  onChange={(e) => handleInputChange("ends", e.target.value)}
                  className="text-green-600"
                />
                <span className="text-sm text-gray-700">After</span>
              </label>
            </div>
          </div>

          {/* Expense Category */}
          <div className="relative">
            <select
              value={formData.expenseCategory}
              onChange={(e) => handleInputChange("expenseCategory", e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-700 appearance-none pr-10"
            >
              <option value="">Expense category</option>
              <option value="needs">Needs</option>
              <option value="wants">Wants</option>
              <option value="savings">Savings</option>
              <option value="miscellaneous">Miscellaneous</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Add as Bill Checkbox */}
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={formData.addAsBill}
              onChange={(e) => handleInputChange("addAsBill", e.target.checked)}
              className="rounded border-gray-300 text-green-600 focus:ring-green-500"
            />
            <span className="text-sm text-gray-700">Add as bill</span>
          </label>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <Button onClick={handleSave} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3">
              Save
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-green-600 text-green-600 hover:bg-green-50 py-3 bg-transparent"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
