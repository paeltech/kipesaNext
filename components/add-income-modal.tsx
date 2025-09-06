"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, Calendar, Plus, Trash2 } from "lucide-react"
import { createIncomeSource } from "@/lib/actions/income-sources"

interface AddIncomeModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (incomeData: any) => void
}

interface BreakdownItem {
  name: string
  amount: string
}

export default function AddIncomeModal({ isOpen, onClose, onSave }: AddIncomeModalProps) {
  const [formData, setFormData] = useState({
    source_name: "",
    source_type: "",
    amount: "",
    frequency: "monthly",
    income_month: "",
  })
  
  const [breakdowns, setBreakdowns] = useState<BreakdownItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!isOpen) return null

  const handleAddBreakdown = () => {
    setBreakdowns([...breakdowns, { name: "", amount: "" }])
  }

  const handleRemoveBreakdown = (index: number) => {
    setBreakdowns(breakdowns.filter((_, i) => i !== index))
  }

  const handleBreakdownChange = (index: number, field: keyof BreakdownItem, value: string) => {
    const newBreakdowns = [...breakdowns]
    newBreakdowns[index] = { ...newBreakdowns[index], [field]: value }
    setBreakdowns(newBreakdowns)
  }

  const handleSave = async () => {
    try {
      setLoading(true)
      setError(null)

      // Validate form data
      if (!formData.source_name.trim()) {
        throw new Error("Source name is required")
      }
      if (!formData.source_type) {
        throw new Error("Source type is required")
      }
      if (!formData.amount || Number(formData.amount) <= 0) {
        throw new Error("Valid amount is required")
      }
      if (formData.frequency === "once-off" && !formData.income_month) {
        throw new Error("Income month is required for once-off incomes")
      }

      // Create FormData for server action
      const submitData = new FormData()
      submitData.append("source_name", formData.source_name)
      submitData.append("source_type", formData.source_type)
      submitData.append("amount", formData.amount)
      submitData.append("frequency", formData.frequency)
      if (formData.frequency === "once-off") {
        submitData.append("income_month", formData.income_month)
      }
      
      // Add breakdowns if any
      if (breakdowns.length > 0) {
        const validBreakdowns = breakdowns.filter(b => b.name.trim() && b.amount.trim())
        submitData.append("breakdowns", JSON.stringify(validBreakdowns))
      }

      const { success, error } = await createIncomeSource(submitData)
      
      if (success) {
        onSave(formData)
        // Reset form
        setFormData({
          source_name: "",
          source_type: "",
          amount: "",
          frequency: "monthly",
          income_month: "",
        })
        setBreakdowns([])
        setError(null)
      } else {
        throw new Error(error || "Failed to create income source")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create income source")
      console.error("Error creating income source:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    // Reset form on close
    setFormData({
      source_name: "",
      source_type: "",
      amount: "",
      frequency: "monthly",
      income_month: "",
    })
    setBreakdowns([])
    setError(null)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4 pointer-events-auto">
      <div className="bg-white rounded-lg w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="bg-green-600 text-white p-4 rounded-t-lg flex items-center justify-between sticky top-0">
          <h2 className="text-lg font-semibold">Add income source</h2>
          <Button variant="ghost" size="sm" onClick={handleClose} className="text-white hover:bg-kipesa-green/20 p-1">
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Source Type</label>
            <select
              className="w-full p-3 border border-gray-300 rounded-lg text-gray-700 bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
              value={formData.source_type}
              onChange={(e) => setFormData({ ...formData, source_type: e.target.value })}
            >
              <option value="">Select source type</option>
              <option value="salary">Salary</option>
              <option value="business">Business</option>
              <option value="investment">Investment</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Source Name</label>
            <input
              type="text"
              placeholder="e.g., Main Job, Side Business, Stock Dividends"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              value={formData.source_name}
              onChange={(e) => setFormData({ ...formData, source_name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Amount (TZS)</label>
            <input
              type="number"
              placeholder="0.00"
              min="0"
              step="0.01"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Frequency</label>
            <select
              className="w-full p-3 border border-gray-300 rounded-lg text-gray-700 bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
              value={formData.frequency}
              onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
              <option value="once-off">Once-off</option>
            </select>
          </div>

          {/* Month picker for once-off incomes */}
          {formData.frequency === "once-off" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Income Month</label>
              <input
                type="month"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                value={formData.income_month}
                onChange={(e) => setFormData({ ...formData, income_month: e.target.value })}
                required
              />
              <p className="text-sm text-gray-500 mt-1">Select the month this income will be received</p>
            </div>
          )}

          {/* Breakdowns Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">Breakdowns (Optional)</label>
              <Button
                type="button"
                onClick={handleAddBreakdown}
                variant="outline"
                size="sm"
                className="text-green-600 border-green-600 hover:bg-green-50"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>
            
            {breakdowns.length > 0 && (
              <div className="space-y-3">
                {breakdowns.map((breakdown, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="Breakdown name"
                      className="flex-1 p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      value={breakdown.name}
                      onChange={(e) => handleBreakdownChange(index, "name", e.target.value)}
                    />
                    <input
                      type="number"
                      placeholder="Amount"
                      min="0"
                      step="0.01"
                      className="w-24 p-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      value={breakdown.amount}
                      onChange={(e) => handleBreakdownChange(index, "amount", e.target.value)}
                    />
                    <Button
                      type="button"
                      onClick={() => handleRemoveBreakdown(index)}
                      variant="ghost"
                      size="sm"
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex space-x-3 pt-4">
            <Button 
              onClick={handleSave} 
              disabled={loading}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 disabled:opacity-50"
            >
              {loading ? "Saving..." : "Save"}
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
