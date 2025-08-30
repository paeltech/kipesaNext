"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { createUnifiedTransaction, updateUnifiedTransaction, UnifiedTransactionWithRelations } from "@/lib/actions/unified-transactions"
import { getMonthlyBudgets, type MonthlyBudget } from "@/lib/actions/budgets"
import { getFinancialAccounts, type FinancialAccount } from "@/lib/actions/financial-accounts"
import { toast } from "sonner"
import { formatCurrency } from "@/lib/utils"
import { 
  TransactionModal, 
  ModalFormSection, 
  ModalFormRow, 
  ModalActions, 
  FormField, 
  FormFieldGroup 
} from "@/components/ui/financial-modal"

interface AddUnifiedTransactionModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  transactionToEdit?: UnifiedTransactionWithRelations
}

interface Budget {
  id: string
  budget_month: string
  category: string
  subcategory: string | null
  budgeted_amount: number
}

// Using imported FinancialAccount type from financial-accounts actions

export default function AddUnifiedTransactionModal({ 
  isOpen, 
  onClose, 
  onSuccess, 
  transactionToEdit 
}: AddUnifiedTransactionModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    type: "expense" as "income" | "expense" | "transfer",
    category: "needs" as "needs" | "wants" | "savings" | "miscellaneous",
    subcategory: "",
    date: new Date().toISOString().split('T')[0],
    frequency: "one-time" as "one-time" | "daily" | "weekly" | "monthly" | "yearly",
    description: "",
    budget_id: "no-budget",
    account_id: "no-account",
    related_bill_id: ""
  })
  const [budgets, setBudgets] = useState<MonthlyBudget[]>([])
  const [accounts, setAccounts] = useState<FinancialAccount[]>([])
  const [loading, setLoading] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)

  useEffect(() => {
    console.log("🔄 useEffect triggered, isOpen:", isOpen)
    if (isOpen) {
      console.log("🚀 Modal is open, loading budgets and accounts...")
      loadBudgetsAndAccounts()
      if (transactionToEdit) {
        setIsEditMode(true)
        setFormData({
          name: transactionToEdit.name || "",
          amount: transactionToEdit.amount?.toString() || "",
          type: transactionToEdit.type || "expense",
          category: transactionToEdit.category || "needs",
          subcategory: transactionToEdit.subcategory || "",
          date: transactionToEdit.date || new Date().toISOString().split('T')[0],
          frequency: transactionToEdit.frequency || "one-time",
          description: transactionToEdit.description || "",
          budget_id: transactionToEdit.budget_id || "no-budget",
          account_id: transactionToEdit.account_id || "no-account",
          related_bill_id: transactionToEdit.related_bill_id || ""
        })
      } else {
        setIsEditMode(false)
        setFormData({
          name: "",
          amount: "",
          type: "expense",
          category: "needs",
          subcategory: "",
          date: new Date().toISOString().split('T')[0],
          frequency: "one-time",
          description: "",
          budget_id: "no-budget",
          account_id: "no-account",
          related_bill_id: ""
        })
      }
    }
  }, [isOpen, transactionToEdit])

  const loadBudgetsAndAccounts = async () => {
    try {
      console.log("🔄 Loading budgets and accounts...")
      const [budgetsResult, accountsResult] = await Promise.all([
        getMonthlyBudgets(),
        getFinancialAccounts()
      ])

      console.log("📊 Budgets result:", budgetsResult)
      console.log("🏦 Accounts result:", accountsResult)

      if (budgetsResult.data && !budgetsResult.error) {
        setBudgets(budgetsResult.data || [])
        console.log("✅ Budgets loaded:", budgetsResult.data?.length || 0)
      } else {
        console.error("❌ Failed to load budgets:", budgetsResult.error)
        console.log("📊 Budgets result structure:", budgetsResult)
        // Add sample budget data for testing
        const sampleBudgets = [
          {
            id: "sample-budget-1",
            user_id: "sample-user-1",
            budget_month: "2025-01",
            category: "needs" as const,
            subcategory: "Food",
            budgeted_amount: 50000,
            actual_spent: 25000,
            remaining_amount: 25000,
            currency: "TZS",
            is_active: true,
            last_updated: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: "sample-budget-2",
            user_id: "sample-user-1", 
            budget_month: "2025-01",
            category: "wants" as const,
            subcategory: "Entertainment",
            budgeted_amount: 20000,
            actual_spent: 15000,
            remaining_amount: 5000,
            currency: "TZS",
            is_active: true,
            last_updated: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ]
        setBudgets(sampleBudgets)
        console.log("📊 Using sample budget data for testing")
      }

      if (accountsResult.data && !accountsResult.error) {
        setAccounts(accountsResult.data || [])
        console.log("✅ Accounts loaded:", accountsResult.data?.length || 0)
      } else {
        console.error("❌ Failed to load accounts:", accountsResult.error)
        console.log("🏦 Accounts result structure:", accountsResult)
        // Add sample account data for testing
        const sampleAccounts = [
          {
            id: "sample-account-1",
            user_id: "sample-user-1",
            account_name: "Main Bank Account",
            account_type: "bank" as const,
            bank_name: "Sample Bank",
            account_number: "1234567890",
            balance: 150000,
            currency: "TZS",
            is_active: true,
            created_at: new Date().toISOString()
          },
          {
            id: "sample-account-2",
            user_id: "sample-user-1",
            account_name: "Mobile Money",
            account_type: "mobile_money" as const,
            bank_name: null,
            account_number: null,
            balance: 75000,
            currency: "TZS",
            is_active: true,
            created_at: new Date().toISOString()
          }
        ]
        setAccounts(sampleAccounts)
        console.log("🏦 Using sample account data for testing")
      }
    } catch (error) {
      console.error("❌ Error loading budgets and accounts:", error)
    }
  }

  const handleSave = async () => {
    try {
      setLoading(true)
      
      // Validate required fields
      if (!formData.name || !formData.amount || !formData.date) {
        toast.error("Please fill in all required fields")
        return
      }

      if (isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) {
        toast.error("Please enter a valid amount")
        return
      }

      // Validate budget constraints
      if (formData.budget_id !== "no-budget" && formData.type === 'expense') {
        const selectedBudget = budgets.find(b => b.id === formData.budget_id)
        if (selectedBudget) {
          const currentSpent = selectedBudget.actual_spent || 0
          const newSpent = currentSpent + parseFloat(formData.amount)
          const remaining = selectedBudget.budgeted_amount - newSpent
          if (remaining < 0) {
            const overBudgetAmount = Math.abs(remaining)
            const shouldContinue = window.confirm(
              `This expense will exceed your ${selectedBudget.category} budget by ${formatCurrency(overBudgetAmount)}. Do you want to continue?`
            )
            if (!shouldContinue) return
          }
        }
      }

      // Validate account balance
      if (formData.account_id !== "no-account" && formData.type === 'expense') {
        const selectedAccount = accounts.find(a => a.id === formData.account_id)
        if (selectedAccount) {
          const currentBalance = selectedAccount.balance
          const transactionAmount = parseFloat(formData.amount)
          if (transactionAmount > currentBalance) {
            const shortfall = transactionAmount - currentBalance
            const shouldContinue = window.confirm(
              `This expense exceeds your account balance by ${formatCurrency(shortfall)}. Do you want to continue?`
            )
            if (!shouldContinue) return
          }
        }
      }

      // Create FormData for the server action
      const submitData = new FormData()
      submitData.append("name", formData.name)
      submitData.append("amount", formData.amount)
      submitData.append("type", formData.type)
      submitData.append("category", formData.category)
      submitData.append("subcategory", formData.subcategory)
      submitData.append("date", formData.date)
      submitData.append("frequency", formData.frequency)
      submitData.append("description", formData.description)
      submitData.append("budget_id", formData.budget_id)
      submitData.append("account_id", formData.account_id)
      submitData.append("related_bill_id", formData.related_bill_id)

      let result
      if (isEditMode && transactionToEdit) {
        result = await updateUnifiedTransaction(transactionToEdit.id, submitData)
      } else {
        result = await createUnifiedTransaction(submitData)
      }
      
      if (result.success) {
        toast.success(isEditMode ? "Transaction updated successfully!" : "Transaction created successfully!")
        onSuccess()
        onClose()
      } else {
        toast.error(result.error || "Failed to save transaction")
      }
    } catch (error) {
      console.error("Error saving transaction:", error)
      toast.error("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <TransactionModal
      isOpen={isOpen}
      onClose={onClose}
      isEditMode={isEditMode}
      loading={loading}
    >
      <div className="space-y-6">
        {/* Basic Information */}
        <ModalFormSection title="Transaction Details">
          <FormField label="Transaction Name" required>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter transaction name"
            />
          </FormField>

          <ModalFormRow>
            <FormField label="Amount" required>
              <Input
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0.00"
              />
              {formData.amount && formData.account_id !== "no-account" && (
                <div className="mt-1 text-xs text-gray-600">
                  {(() => {
                    const selectedAccount = accounts.find(a => a.id === formData.account_id)
                    if (selectedAccount) {
                      const currentBalance = selectedAccount.balance
                      const transactionAmount = parseFloat(formData.amount)
                      const newBalance = formData.type === 'expense' 
                        ? currentBalance - transactionAmount 
                        : currentBalance + transactionAmount
                      return (
                        <span className={newBalance < 0 ? 'text-red-600' : 'text-gray-600'}>
                          {selectedAccount.account_name} balance: {formatCurrency(currentBalance)} → {formatCurrency(newBalance)}
                          {newBalance < 0 && ' (Insufficient funds)'}
                        </span>
                      )
                    }
                    return ""
                  })()}
                </div>
              )}
            </FormField>

            <FormField label="Date" required>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </FormField>
          </ModalFormRow>

          <ModalFormRow>
            <FormField label="Transaction Type" required>
              <Select
                value={formData.type}
                onValueChange={(value) => {
                  console.log("🔄 Transaction type changed to:", value)
                  setFormData({ ...formData, type: value as "income" | "expense" | "transfer" })
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select transaction type" />
                </SelectTrigger>
                <SelectContent className="z-[10001]">
                  <SelectItem value="expense">Expense</SelectItem>
                  <SelectItem value="income">Income</SelectItem>
                  <SelectItem value="transfer">Transfer</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Frequency">
              <Select
                value={formData.frequency}
                onValueChange={(value) => setFormData({ ...formData, frequency: value as "one-time" | "daily" | "weekly" | "monthly" | "yearly" })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select frequency" />
                </SelectTrigger>
                <SelectContent className="z-[10001]">
                  <SelectItem value="one-time">One Time</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
          </ModalFormRow>
        </ModalFormSection>

        {/* Classification */}
        <ModalFormSection title="Classification">
          <ModalFormRow>
            <FormField label="Category" required>
              <Select
                value={formData.category}
                onValueChange={(value) => {
                  console.log("🔄 Category changed to:", value)
                  setFormData({ ...formData, category: value as "needs" | "wants" | "savings" | "miscellaneous" })
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent className="z-[10001]">
                  <SelectItem value="needs">Needs</SelectItem>
                  <SelectItem value="wants">Wants</SelectItem>
                  <SelectItem value="savings">Savings</SelectItem>
                  <SelectItem value="miscellaneous">Miscellaneous</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Subcategory">
              <Input
                value={formData.subcategory}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                placeholder="Enter subcategory (optional)"
              />
            </FormField>
          </ModalFormRow>
        </ModalFormSection>

        {/* Associations */}
        <ModalFormSection title="Associations">
          <ModalFormRow>
            <FormField label="Budget Item">
              <Select
                value={formData.budget_id}
                onValueChange={(value) => {
                  console.log("🔄 Budget selected:", value)
                  setFormData({ ...formData, budget_id: value })
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select budget item or no budget" />
                </SelectTrigger>
                <SelectContent className="z-[10001]">
                  <SelectItem value="no-budget">No Budget</SelectItem>
                  {budgets.map((budget) => {
                    const remainingAmount = budget.budgeted_amount - (budget.actual_spent || 0)
                    const isOverBudget = remainingAmount < 0
                    return (
                      <SelectItem key={budget.id} value={budget.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">
                            {budget.category} - {budget.subcategory || 'General'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {budget.budget_month} • Budget: {formatCurrency(budget.budgeted_amount)}
                          </span>
                          <span className={`text-xs ${isOverBudget ? 'text-red-600' : 'text-green-600'}`}>
                            Remaining: {formatCurrency(remainingAmount)}
                          </span>
                        </div>
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
              {formData.budget_id !== "no-budget" && formData.budget_id && (
                <div className="mt-2 p-2 bg-blue-50 rounded border-l-4 border-blue-400">
                  <p className="text-xs text-blue-800">
                    <strong>Budget Info:</strong> This transaction will be tracked against the selected budget.
                    {(() => {
                      const selectedBudget = budgets.find(b => b.id === formData.budget_id)
                      if (selectedBudget) {
                        const remaining = selectedBudget.budgeted_amount - (selectedBudget.actual_spent || 0)
                        return ` Remaining budget: ${formatCurrency(remaining)}`
                      }
                      return ""
                    })()}
                  </p>
                </div>
              )}
            </FormField>

            <FormField label="Financial Account">
              <Select
                value={formData.account_id}
                onValueChange={(value) => {
                  console.log("🔄 Account selected:", value)
                  setFormData({ ...formData, account_id: value })
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select account or no account" />
                </SelectTrigger>
                <SelectContent className="z-[10001]">
                  <SelectItem value="no-account">No Account</SelectItem>
                  {accounts.map((account) => (
                    <SelectItem key={account.id} value={account.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {account.account_name}
                        </span>
                        <span className="text-xs text-gray-500">
                          {account.account_type} • Balance: {formatCurrency(account.balance)}
                        </span>
                        {formData.amount && formData.type === 'expense' && (
                          <span className="text-xs text-orange-600">
                            After transaction: {formatCurrency(account.balance - parseFloat(formData.amount))}
                          </span>
                        )}
                        {formData.amount && formData.type === 'income' && (
                          <span className="text-xs text-green-600">
                            After transaction: {formatCurrency(account.balance + parseFloat(formData.amount))}
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {formData.account_id !== "no-account" && formData.account_id && formData.amount && (
                <div className="mt-2 p-2 bg-green-50 rounded border-l-4 border-green-400">
                  <p className="text-xs text-green-800">
                    <strong>Account Impact:</strong> This transaction will 
                    {formData.type === 'expense' ? ' decrease' : ' increase'} your account balance.
                    {(() => {
                      const selectedAccount = accounts.find(a => a.id === formData.account_id)
                      if (selectedAccount) {
                        const currentBalance = selectedAccount.balance
                        const transactionAmount = parseFloat(formData.amount)
                        const newBalance = formData.type === 'expense' 
                          ? currentBalance - transactionAmount 
                          : currentBalance + transactionAmount
                        return ` New balance: ${formatCurrency(newBalance)}`
                      }
                      return ""
                    })()}
                  </p>
                </div>
              )}
            </FormField>
          </ModalFormRow>
        </ModalFormSection>

        {/* Additional Details */}
        <ModalFormSection title="Additional Details">
          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter transaction description (optional)"
              rows={3}
            />
          </FormField>
        </ModalFormSection>

        {/* Debug Information */}
        <ModalFormSection title="Debug Information">
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
            <div className="text-sm">
              <p><strong>Budgets Loaded:</strong> {budgets.length}</p>
              <p><strong>Accounts Loaded:</strong> {accounts.length}</p>
              <p><strong>Modal State:</strong> {isOpen ? 'Open' : 'Closed'}</p>
              <p><strong>Form Data:</strong> {JSON.stringify(formData, null, 2)}</p>
            </div>
            {budgets.length > 0 && (
              <div className="text-xs">
                <p><strong>Available Budgets:</strong></p>
                <ul className="ml-4">
                  {budgets.map((budget, index) => (
                    <li key={index}>
                      {budget.category} - {budget.subcategory || 'General'} ({budget.budget_month})
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {accounts.length > 0 && (
              <div className="text-xs">
                <p><strong>Available Accounts:</strong></p>
                <ul className="ml-4">
                  {accounts.map((account, index) => (
                    <li key={index}>
                      {account.account_name} ({account.account_type}) - {formatCurrency(account.balance)}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </ModalFormSection>

        {/* Transaction Impact Summary */}
        {formData.amount && (formData.budget_id !== "no-budget" || formData.account_id !== "no-account") && (
          <ModalFormSection title="Transaction Impact Summary">
            <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
              {/* Budget Impact */}
              {formData.budget_id !== "no-budget" && formData.type === 'expense' && (
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded border-l-4 border-blue-400">
                  <div>
                    <span className="text-sm font-medium text-blue-800">Budget Impact</span>
                    <p className="text-xs text-blue-600">
                      {(() => {
                        const selectedBudget = budgets.find(b => b.id === formData.budget_id)
                        if (selectedBudget) {
                          const currentSpent = selectedBudget.actual_spent || 0
                          const newSpent = currentSpent + parseFloat(formData.amount)
                          const remaining = selectedBudget.budgeted_amount - newSpent
                          return `${selectedBudget.category} budget: ${formatCurrency(currentSpent)} → ${formatCurrency(newSpent)} (${formatCurrency(remaining)} remaining)`
                        }
                        return ""
                      })()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-medium text-blue-800">
                      {(() => {
                        const selectedBudget = budgets.find(b => b.id === formData.budget_id)
                        if (selectedBudget) {
                          const currentSpent = selectedBudget.actual_spent || 0
                          const newSpent = currentSpent + parseFloat(formData.amount)
                          const remaining = selectedBudget.budgeted_amount - newSpent
                          return remaining < 0 ? "⚠️ Over Budget" : "✅ Within Budget"
                        }
                        return ""
                      })()}
                    </span>
                  </div>
                </div>
              )}

              {/* Account Impact */}
              {formData.account_id !== "no-account" && (
                <div className="flex items-center justify-between p-3 bg-green-50 rounded border-l-4 border-green-400">
                  <div>
                    <span className="text-sm font-medium text-green-800">Account Impact</span>
                    <p className="text-xs text-green-600">
                      {(() => {
                        const selectedAccount = accounts.find(a => a.id === formData.account_id)
                        if (selectedAccount) {
                          const currentBalance = selectedAccount.balance
                          const transactionAmount = parseFloat(formData.amount)
                          const newBalance = formData.type === 'expense' 
                            ? currentBalance - transactionAmount 
                            : currentBalance + transactionAmount
                          return `${selectedAccount.account_name}: ${formatCurrency(currentBalance)} → ${formatCurrency(newBalance)}`
                        }
                        return ""
                      })()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-medium ${
                      formData.type === 'expense' ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {formData.type === 'expense' ? '➖ Decrease' : '➕ Increase'}
                    </span>
                  </div>
                </div>
              )}

              {/* Validation Warnings */}
              {(() => {
                const warnings = []
                
                // Check if expense exceeds budget
                if (formData.budget_id !== "no-budget" && formData.type === 'expense') {
                  const selectedBudget = budgets.find(b => b.id === formData.budget_id)
                  if (selectedBudget) {
                    const currentSpent = selectedBudget.actual_spent || 0
                    const newSpent = currentSpent + parseFloat(formData.amount)
                    const remaining = selectedBudget.budgeted_amount - newSpent
                    if (remaining < 0) {
                      warnings.push(`⚠️ This expense will exceed your ${selectedBudget.category} budget by ${formatCurrency(Math.abs(remaining))}`)
                    }
                  }
                }

                // Check if expense exceeds account balance
                if (formData.account_id !== "no-account" && formData.type === 'expense') {
                  const selectedAccount = accounts.find(a => a.id === formData.account_id)
                  if (selectedAccount) {
                    const currentBalance = selectedAccount.balance
                    const transactionAmount = parseFloat(formData.amount)
                    if (transactionAmount > currentBalance) {
                      warnings.push(`⚠️ This expense exceeds your account balance by ${formatCurrency(transactionAmount - currentBalance)}`)
                    }
                  }
                }

                return warnings.length > 0 ? (
                  <div className="p-3 bg-yellow-50 rounded border-l-4 border-yellow-400">
                    <span className="text-sm font-medium text-yellow-800">Warnings</span>
                    <ul className="mt-1 space-y-1">
                      {warnings.map((warning, index) => (
                        <li key={index} className="text-xs text-yellow-700">{warning}</li>
                      ))}
                    </ul>
                  </div>
                ) : null
              })()}
            </div>
          </ModalFormSection>
        )}

        {/* Actions */}
        <ModalActions
          onCancel={onClose}
          onSave={handleSave}
          saveText={isEditMode ? "Update" : "Save"}
          loading={loading}
        />
      </div>
    </TransactionModal>
  )
}
