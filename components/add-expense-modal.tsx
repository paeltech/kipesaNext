"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Calendar, ChevronDown } from "lucide-react"
import { createMonthlyBudget } from "@/lib/actions/budgets"

interface AddExpenseModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (expenseData: any) => void
}

export default function AddExpenseModal({ isOpen, onClose, onSave }: AddExpenseModalProps) {
  const [formData, setFormData] = useState({
    budget_month: "",
    category: "",
    subcategory: "",
    budgeted_amount: "",
    currency: "TZS",
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSave = async () => {
    try {
      setLoading(true)
      setError(null)

      // Validate form data
      if (!formData.budget_month) {
        throw new Error("Budget month is required")
      }
      if (!formData.category) {
        throw new Error("Category is required")
      }
      if (!formData.subcategory) {
        throw new Error("Subcategory is required")
      }
      if (!formData.budgeted_amount || Number(formData.budgeted_amount) <= 0) {
        throw new Error("Valid budgeted amount is required")
      }

      // Create FormData for server action
      const submitData = new FormData()
      submitData.append("budget_month", formData.budget_month)
      submitData.append("category", formData.category)
      submitData.append("subcategory", formData.subcategory)
      submitData.append("budgeted_amount", formData.budgeted_amount)
      submitData.append("currency", formData.currency)

      const { success, error } = await createMonthlyBudget(submitData)
      
      if (success) {
        onSave(formData)
        // Reset form
        setFormData({
          budget_month: "",
          category: "",
          subcategory: "",
          budgeted_amount: "",
          currency: "TZS",
        })
        setError(null)
      } else {
        throw new Error(error || "Failed to create monthly budget")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create monthly budget")
      console.error("Error creating monthly budget:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    // Reset form on close
    setFormData({
      budget_month: "",
      category: "",
      subcategory: "",
      budgeted_amount: "",
      currency: "TZS",
    })
    setError(null)
    onClose()
  }

  const getCurrentMonth = () => {
    const now = new Date()
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  }

  const getMonthOptions = () => {
    const months = []
    const now = new Date()
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      const monthName = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      months.push({ value: monthStr, label: monthName })
    }
    return months
  }

  const getSubcategoryOptions = (category: string) => {
    const subcategories: Record<string, string[]> = {
      needs: [
        "Insurance", "Gas", "Water", "Electricity", "Phone", "Internet", 
        "Healthcare", "Food", "Transportation", "Rent", "Utilities"
      ],
      wants: [
        "House Help", "Gym", "Netflix", "Vacation", "Entertainment", 
        "Shopping", "Dining Out", "Hobbies", "Subscriptions"
      ],
      savings: [
        "Investment", "Home", "Emergency Fund", "Retirement", 
        "Education", "Vehicle", "Business"
      ],
      miscellaneous: [
        "Shopping", "Gifts", "Donations", "Fees", "Other"
      ]
    }
    
    return subcategories[category] || []
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-green-600 text-white p-4 rounded-t-lg flex items-center justify-between sticky top-0">
          <h2 className="text-lg font-semibold">Set Monthly Budget</h2>
          <button onClick={handleClose} className="text-white hover:text-gray-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Content */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {/* Budget Month */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Budget Month</label>
            <div className="relative">
              <select
                value={formData.budget_month}
                onChange={(e) => setFormData({ ...formData, budget_month: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-700 appearance-none pr-10 focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">Select month</option>
                {getMonthOptions().map((month) => (
                  <option key={month.value} value={month.value}>
                    {month.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <div className="relative">
              <select
                value={formData.category}
                onChange={(e) => {
                  setFormData({ 
                    ...formData, 
                    category: e.target.value,
                    subcategory: "" // Reset subcategory when category changes
                  })
                }}
                className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-700 appearance-none pr-10 focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="">Select category</option>
                <option value="needs">Needs</option>
                <option value="wants">Wants</option>
                <option value="savings">Savings</option>
                <option value="miscellaneous">Miscellaneous</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Subcategory */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Subcategory</label>
            <div className="relative">
              <select
                value={formData.subcategory}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-700 appearance-none pr-10 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                disabled={!formData.category}
              >
                <option value="">Select subcategory</option>
                {formData.category && getSubcategoryOptions(formData.category).map((subcategory) => (
                  <option key={subcategory} value={subcategory.toLowerCase().replace(/\s+/g, '_')}>
                    {subcategory}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Budgeted Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Budgeted Amount (TZS)</label>
            <input
              type="number"
              placeholder="0.00"
              min="0"
              step="0.01"
              value={formData.budgeted_amount}
              onChange={(e) => setFormData({ ...formData, budgeted_amount: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            />
          </div>

          {/* Currency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
            <div className="relative">
              <select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                className="w-full p-3 border border-gray-300 rounded-lg bg-white text-gray-700 appearance-none pr-10 focus:ring-2 focus:ring-green-500 focus:border-green-500"
              >
                <option value="TZS">Tanzanian Shilling (TZS)</option>
                <option value="USD">US Dollar (USD)</option>
                <option value="EUR">Euro (EUR)</option>
                <option value="GBP">British Pound (GBP)</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <Button 
              onClick={handleSave} 
              disabled={loading}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save Budget"}
            </Button>
            <Button
              onClick={handleClose}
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
