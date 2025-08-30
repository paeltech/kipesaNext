"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { X, Loader2, Plus, Minus } from "lucide-react"
import { createTransaction } from "@/lib/actions/transactions"
import { getMonthlyBudgets } from "@/lib/actions/budgets"
import { getFinancialAccounts } from "@/lib/actions/financial-accounts"
import { toast } from "sonner"

interface AddTransactionModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  transactionToEdit?: any
}

interface Budget {
  id: string
  budget_month: string
  category: string
  subcategory: string | null
  budgeted_amount: number
}

interface FinancialAccount {
  id: string
  account_name: string
  account_type: string
}

export default function AddTransactionModal({ isOpen, onClose, onSuccess, transactionToEdit }: AddTransactionModalProps) {
  const [formData, setFormData] = useState({
    transaction_name: "",
    amount: "",
    transaction_type: "expense" as "income" | "expense" | "transfer",
    category: "",
    subcategory: "",
    transaction_date: new Date().toISOString().split('T')[0],
    description: "",
    budget_id: "",
    account_id: "no-account"
  })
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [accounts, setAccounts] = useState<FinancialAccount[]>([])
  const [loading, setLoading] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)

  useEffect(() => {
    if (isOpen) {
      loadBudgetsAndAccounts()
      if (transactionToEdit) {
        setIsEditMode(true)
        setFormData({
          transaction_name: transactionToEdit.transaction_name || "",
          amount: transactionToEdit.amount?.toString() || "",
          transaction_type: transactionToEdit.transaction_type || "expense",
          category: transactionToEdit.category || "",
          subcategory: transactionToEdit.subcategory || "",
          transaction_date: transactionToEdit.transaction_date || new Date().toISOString().split('T')[0],
          description: transactionToEdit.description || "",
          budget_id: transactionToEdit.budget_id || "",
          account_id: transactionToEdit.account_id || "no-account"
        })
      } else {
        setIsEditMode(false)
        setFormData({
          transaction_name: "",
          amount: "",
          transaction_type: "expense",
          category: "",
          subcategory: "",
          transaction_date: new Date().toISOString().split('T')[0],
          description: "",
          budget_id: "",
          account_id: ""
        })
      }
    }
  }, [isOpen, transactionToEdit])

  const loadBudgetsAndAccounts = async () => {
    try {
      const [budgetsResult, accountsResult] = await Promise.all([
        getMonthlyBudgets(),
        getFinancialAccounts()
      ])

      if (budgetsResult.data && !budgetsResult.error) {
        setBudgets(budgetsResult.data || [])
      }

      if (accountsResult.data && !accountsResult.error) {
        setAccounts(accountsResult.data || [])
      }
    } catch (error) {
      console.error("Error loading budgets and accounts:", error)
    }
  }

  const handleSave = async () => {
    try {
      setLoading(true)
      
      // Validate required fields
      if (!formData.transaction_name || !formData.amount || !formData.transaction_date) {
        toast.error("Please fill in all required fields")
        return
      }

      if (isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) {
        toast.error("Please enter a valid amount")
        return
      }

      // Create FormData for the server action
      const submitData = new FormData()
      submitData.append("transaction_name", formData.transaction_name)
      submitData.append("amount", formData.amount)
      submitData.append("transaction_type", formData.transaction_type)
      submitData.append("category", formData.category)
      submitData.append("subcategory", formData.subcategory)
      submitData.append("transaction_date", formData.transaction_date)
      submitData.append("description", formData.description)
      submitData.append("budget_id", formData.budget_id || "no-budget")
      submitData.append("account_id", formData.account_id === "no-account" ? "" : formData.account_id)

      // Call the server action
      const result = await createTransaction(submitData)
      
      if (result.success) {
        toast.success("Transaction created successfully!")
        onSuccess()
        onClose()
        // Reset form
        setFormData({
          transaction_name: "",
          amount: "",
          transaction_type: "expense",
          category: "",
          subcategory: "",
          transaction_date: new Date().toISOString().split('T')[0],
          description: "",
          budget_id: "",
          account_id: ""
        })
      } else {
        toast.error(result.error || "Failed to create transaction")
      }
    } catch (error) {
      console.error("Error creating transaction:", error)
      toast.error("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-center justify-center p-4 pointer-events-auto">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto relative z-[10000]">
        {/* Header */}
        <div className="bg-green-600 text-white p-4 rounded-t-lg flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {isEditMode ? "Edit Transaction" : "Add Transaction"}
          </h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Content */}
        <div className="p-6 space-y-6">
          {/* Transaction Name */}
          <div>
            <Label htmlFor="transaction_name">Transaction Name *</Label>
            <Input
              id="transaction_name"
              value={formData.transaction_name}
              onChange={(e) => setFormData({ ...formData, transaction_name: e.target.value })}
              placeholder="Enter transaction name"
              className="mt-1"
            />
          </div>

          {/* Amount */}
          <div>
            <Label htmlFor="amount">Amount *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0.00"
              className="mt-1"
            />
          </div>

          {/* Transaction Type */}
          <div>
            <Label htmlFor="transaction_type">Transaction Type *</Label>
            <Select
              value={formData.transaction_type}
              onValueChange={(value: "income" | "expense" | "transfer") =>
                setFormData({ ...formData, transaction_type: value })
              }
            >
              <SelectTrigger className="w-full mt-1">
                <SelectValue placeholder="Select transaction type" />
              </SelectTrigger>
              <SelectContent className="z-[10001]">
                <SelectItem value="expense">Expense</SelectItem>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="transfer">Transfer</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Category */}
          <div>
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              placeholder="e.g., Food, Transport, Entertainment"
              className="mt-1"
            />
          </div>

          {/* Subcategory */}
          <div>
            <Label htmlFor="subcategory">Subcategory</Label>
            <Input
              id="subcategory"
              value={formData.subcategory}
              onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
              placeholder="e.g., Groceries, Dining Out"
              className="mt-1"
            />
          </div>

          {/* Transaction Date */}
          <div>
            <Label htmlFor="transaction_date">Transaction Date *</Label>
            <Input
              id="transaction_date"
              type="date"
              value={formData.transaction_date}
              onChange={(e) => setFormData({ ...formData, transaction_date: e.target.value })}
              className="mt-1"
            />
          </div>

          {/* Budget Selection */}
          <div>
            <Label htmlFor="budget_id">Budget Item</Label>
            <Select
              value={formData.budget_id}
              onValueChange={(value) => setFormData({ ...formData, budget_id: value })}
            >
              <SelectTrigger className="w-full mt-1">
                <SelectValue placeholder="Select budget item or no budget" />
              </SelectTrigger>
              <SelectContent className="z-[10001]">
                <SelectItem value="no-budget">No Budget</SelectItem>
                {budgets.map((budget) => (
                  <SelectItem key={budget.id} value={budget.id}>
                    {budget.category} - {budget.subcategory || 'General'} ({budget.budget_month})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Account Selection */}
          <div>
            <Label htmlFor="account_id">Financial Account</Label>
            <Select
              value={formData.account_id}
              onValueChange={(value) => setFormData({ ...formData, account_id: value })}
            >
              <SelectTrigger className="w-full mt-1">
                <SelectValue placeholder="Select account (optional)" />
              </SelectTrigger>
              <SelectContent className="z-[10001]">
                                    <SelectItem value="no-account">No Account</SelectItem>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    {account.account_name} ({account.account_type})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Additional details about the transaction"
              className="mt-1"
              rows={3}
            />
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
                  {isEditMode ? "Updating..." : "Creating..."}
                </>
              ) : (
                isEditMode ? "Update Transaction" : "Create Transaction"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
