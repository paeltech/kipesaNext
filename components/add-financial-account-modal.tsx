"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, Loader2, Plus, Trash2 } from "lucide-react"
import { createFinancialAccount } from "@/lib/actions/financial-accounts"
import { toast } from "sonner"

interface AddFinancialAccountModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (accountData: {
    account_name: string
    account_type: "bank" | "mobile_money"
    bank_name: string
    account_number: string
    balance: string
    currency: string
  }) => void
}

interface Breakdown {
  type: "fixed" | "savings" | "current"
  amount: string
}

export default function AddFinancialAccountModal({ isOpen, onClose, onSave }: AddFinancialAccountModalProps) {
  const [formData, setFormData] = useState({
    account_name: "",
    account_type: "bank" as "bank" | "mobile_money",
    bank_name: "",
    account_number: "",
    balance: "",
    currency: "TZS",
  })
  const [breakdowns, setBreakdowns] = useState<Breakdown[]>([])
  const [loading, setLoading] = useState(false)

  const handleSave = async () => {
    try {
      setLoading(true)
      
      // Validate required fields
      if (!formData.account_name || !formData.balance) {
        toast.error("Please fill in all required fields")
        return
      }

      if (isNaN(Number(formData.balance)) || Number(formData.balance) < 0) {
        toast.error("Please enter a valid balance")
        return
      }

      // Create FormData for the server action
      const submitData = new FormData()
      submitData.append("account_name", formData.account_name)
      submitData.append("account_type", formData.account_type)
      submitData.append("balance", formData.balance)
      submitData.append("currency", formData.currency)
      
      if (formData.bank_name) {
        submitData.append("bank_name", formData.bank_name)
      }
      if (formData.account_number) {
        submitData.append("account_number", formData.account_number)
      }
      
      // Add breakdowns if any
      if (breakdowns.length > 0) {
        submitData.append("breakdowns", JSON.stringify(breakdowns))
      }

      // Call the server action
      const result = await createFinancialAccount(submitData)
      
      if (result.success) {
        toast.success("Financial account created successfully!")
        onSave(formData)
        onClose()
        // Reset form
        setFormData({
          account_name: "",
          account_type: "bank",
          bank_name: "",
          account_number: "",
          balance: "",
          currency: "TZS",
        })
        setBreakdowns([])
      } else {
        toast.error(result.error || "Failed to create financial account")
      }
    } catch (error) {
      console.error("Error creating financial account:", error)
      toast.error("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  const addBreakdown = () => {
    setBreakdowns([...breakdowns, { type: "savings", amount: "" }])
  }

  const removeBreakdown = (index: number) => {
    setBreakdowns(breakdowns.filter((_, i) => i !== index))
  }

  const updateBreakdown = (index: number, field: keyof Breakdown, value: string) => {
    const newBreakdowns = [...breakdowns]
    newBreakdowns[index] = { ...newBreakdowns[index], [field]: value }
    setBreakdowns(newBreakdowns)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-center justify-center p-4 pointer-events-auto">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto relative z-[10000]">
        {/* Header */}
        <div className="bg-green-600 text-white p-4 rounded-t-lg flex items-center justify-between">
          <h2 className="text-lg font-semibold">Add Financial Account</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Content */}
        <div className="p-6 space-y-6">
          {/* Account Name */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Account Name *</label>
            <Input
              placeholder="e.g., Main Bank Account"
              value={formData.account_name}
              onChange={(e) => setFormData({ ...formData, account_name: e.target.value })}
              required
            />
          </div>

          {/* Account Type */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Account Type *</label>
            <Select
              value={formData.account_type}
              onValueChange={(value: "bank" | "mobile_money") => 
                setFormData({ ...formData, account_type: value })
              }
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select account type" />
              </SelectTrigger>
              <SelectContent className="z-[10001]">
                <SelectItem value="bank">Bank Account</SelectItem>
                <SelectItem value="mobile_money">Mobile Money</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Bank Name (only for bank accounts) */}
          {formData.account_type === "bank" && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Bank Name</label>
              <Input
                placeholder="e.g., CRDB Bank"
                value={formData.bank_name}
                onChange={(e) => setFormData({ ...formData, bank_name: e.target.value })}
              />
            </div>
          )}

          {/* Account Number (only for bank accounts) */}
          {formData.account_type === "bank" && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Account Number</label>
              <Input
                placeholder="e.g., 1234567890"
                value={formData.account_number}
                onChange={(e) => setFormData({ ...formData, account_number: e.target.value })}
              />
            </div>
          )}

          {/* Balance */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Current Balance *</label>
            <Input
              type="number"
              placeholder="0.00"
              value={formData.balance}
              onChange={(e) => setFormData({ ...formData, balance: e.target.value })}
              required
            />
          </div>

          {/* Currency */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Currency</label>
            <Select
              value={formData.currency}
              onValueChange={(value) => setFormData({ ...formData, currency: value })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select currency" />
              </SelectTrigger>
              <SelectContent className="z-[10001]">
                <SelectItem value="TZS">Tanzanian Shilling (TZS)</SelectItem>
                <SelectItem value="USD">US Dollar (USD)</SelectItem>
                <SelectItem value="EUR">Euro (EUR)</SelectItem>
                <SelectItem value="GBP">British Pound (GBP)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Account Breakdowns */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">Account Breakdowns</label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addBreakdown}
                className="flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add</span>
              </Button>
            </div>

            {breakdowns.map((breakdown, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 border rounded-lg">
                <Select
                  value={breakdown.type}
                  onValueChange={(value: "fixed" | "savings" | "current") => 
                    updateBreakdown(index, "type", value)
                  }
                >
                  <SelectTrigger className="w-24">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent className="z-[10001]">
                    <SelectItem value="fixed">Fixed</SelectItem>
                    <SelectItem value="savings">Savings</SelectItem>
                    <SelectItem value="current">Current</SelectItem>
                  </SelectContent>
                </Select>
                
                <Input
                  type="number"
                  placeholder="Amount"
                  value={breakdown.amount}
                  onChange={(e) => updateBreakdown(index, "amount", e.target.value)}
                  className="flex-1"
                />
                
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeBreakdown(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              className="flex-1 bg-green-600 hover:bg-green-700"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
