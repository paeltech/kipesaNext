"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Calendar } from "lucide-react"

interface AddIncomeModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (incomeData: any) => void
}

export default function AddIncomeModal({ isOpen, onClose, onSave }: AddIncomeModalProps) {
  const [formData, setFormData] = useState({
    typeOfIncome: "",
    sourceOfIncome: "",
    amount: "",
    repeatTime: "",
    repeatEvery: "",
    dayOfMonth: "",
    ends: "never",
  })

  if (!isOpen) return null

  const handleSave = () => {
    onSave(formData)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4 pointer-events-auto">
      <div className="bg-white rounded-lg w-full max-w-md shadow-2xl">
        <div className="bg-green-600 text-white p-4 rounded-t-lg flex items-center justify-between">
          <h2 className="text-lg font-semibold">Add income source</h2>
          <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-green-700 p-1">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <select
              className="w-full p-3 border border-gray-300 rounded-lg text-gray-500 bg-white"
              value={formData.typeOfIncome}
              onChange={(e) => setFormData({ ...formData, typeOfIncome: e.target.value })}
            >
              <option value="">Type of income</option>
              <option value="salary">Salary</option>
              <option value="business">Business</option>
              <option value="investment">Investment</option>
              <option value="freelance">Freelance</option>
            </select>
          </div>

          <div>
            <input
              type="text"
              placeholder="Source of income"
              className="w-full p-3 border border-gray-300 rounded-lg"
              value={formData.sourceOfIncome}
              onChange={(e) => setFormData({ ...formData, sourceOfIncome: e.target.value })}
            />
          </div>

          <div>
            <input
              type="text"
              placeholder="Amount"
              className="w-full p-3 border border-gray-300 rounded-lg"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            />
          </div>

          <div>
            <h3 className="text-gray-700 font-medium mb-3">Recurrence Rule</h3>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <select
                className="p-3 border border-gray-300 rounded-lg text-gray-500 bg-white"
                value={formData.repeatTime}
                onChange={(e) => setFormData({ ...formData, repeatTime: e.target.value })}
              >
                <option value="">Repeat time</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
              </select>
              <select
                className="p-3 border border-gray-300 rounded-lg text-gray-500 bg-white"
                value={formData.repeatEvery}
                onChange={(e) => setFormData({ ...formData, repeatEvery: e.target.value })}
              >
                <option value="">Repeat every</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="6">6</option>
              </select>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="Select day of month"
                className="w-full p-3 border border-gray-300 rounded-lg pr-10"
                value={formData.dayOfMonth}
                onChange={(e) => setFormData({ ...formData, dayOfMonth: e.target.value })}
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>
          </div>

          <div>
            <h3 className="text-gray-700 font-medium mb-3">Ends</h3>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="ends"
                  value="never"
                  checked={formData.ends === "never"}
                  onChange={(e) => setFormData({ ...formData, ends: e.target.value })}
                  className="text-green-600"
                />
                <span className="text-gray-700">Never</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="ends"
                  value="on"
                  checked={formData.ends === "on"}
                  onChange={(e) => setFormData({ ...formData, ends: e.target.value })}
                  className="text-green-600"
                />
                <span className="text-gray-700">On</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="ends"
                  value="after"
                  checked={formData.ends === "after"}
                  onChange={(e) => setFormData({ ...formData, ends: e.target.value })}
                  className="text-green-600"
                />
                <span className="text-gray-700">After</span>
              </label>
            </div>
          </div>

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
