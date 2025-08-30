"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, Calendar, Loader2, Plus, Edit3 } from "lucide-react"
import { createBill } from "@/lib/actions/bills"
import { getFinancialAccounts } from "@/lib/actions/financial-accounts"
import { toast } from "sonner"
import { formatCurrency } from "@/lib/utils"

interface AddBillModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (billData: any) => void
}

export default function AddBillModal({ isOpen, onClose, onSave }: AddBillModalProps) {
  const [formData, setFormData] = useState({
    service_name: "",
    amount: "",
    due_date: "",
    frequency: "monthly" as "daily" | "weekly" | "monthly" | "yearly",
    account_id: "",
    add_to_budget: false,
  })
  const [loading, setLoading] = useState(false)
  const [isCustomService, setIsCustomService] = useState(false)
  const [customServiceName, setCustomServiceName] = useState("")
  const [accounts, setAccounts] = useState<any[]>([])
  const [accountsLoading, setAccountsLoading] = useState(false)

  // Load financial accounts when modal opens
  useEffect(() => {
    if (isOpen) {
      loadAccounts()
    }
  }, [isOpen])

  const loadAccounts = async () => {
    try {
      setAccountsLoading(true)
      console.log("🔄 Loading financial accounts for bill modal...")
      
      const accountsResult = await getFinancialAccounts()
      console.log("🏦 Accounts result:", accountsResult)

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
            account_name: "Main Bank Account",
            account_type: "bank",
            balance: 150000
          },
          {
            id: "sample-account-2",
            account_name: "Mobile Money",
            account_type: "mobile_money", 
            balance: 75000
          }
        ]
        setAccounts(sampleAccounts)
        console.log("🏦 Using sample account data for testing")
      }
    } catch (error) {
      console.error("❌ Error loading accounts:", error)
      setAccounts([])
    } finally {
      setAccountsLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setLoading(true)
      
      // Validate required fields
      if ((!formData.service_name && !isCustomService) || !formData.amount || !formData.due_date) {
        toast.error("Please fill in all required fields")
        return
      }

      // Validate custom service name if custom service is selected
      if (isCustomService && !customServiceName.trim()) {
        toast.error("Please enter a custom service name")
        return
      }

      if (isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) {
        toast.error("Please enter a valid amount")
        return
      }

      // Create FormData for the server action
      const submitData = new FormData()
      const finalServiceName = isCustomService ? customServiceName : formData.service_name
      
      console.log("📝 Form submission debug:")
      console.log("• isCustomService:", isCustomService)
      console.log("• customServiceName:", customServiceName)
      console.log("• formData.service_name:", formData.service_name)
      console.log("• finalServiceName:", finalServiceName)
      console.log("• amount:", formData.amount)
      console.log("• due_date:", formData.due_date)
      console.log("• frequency:", formData.frequency)
      console.log("• account_id:", formData.account_id)
      console.log("• add_to_budget:", formData.add_to_budget)
      
      submitData.append("service_name", finalServiceName)
      submitData.append("amount", formData.amount)
      submitData.append("due_date", formData.due_date)
      submitData.append("frequency", formData.frequency)
      if (formData.account_id) {
        submitData.append("account_id", formData.account_id)
      }
      submitData.append("add_to_budget", formData.add_to_budget.toString())

      // Call the server action
      console.log("🚀 Calling createBill server action...")
      const result = await createBill(submitData)
      console.log("📊 Server action result:", result)
      
      if (result.success) {
        toast.success("Bill created successfully!")
        onSave(formData)
        onClose()
        // Reset form
        setFormData({
          service_name: "",
          amount: "",
          due_date: "",
          frequency: "monthly",
          account_id: "",
          add_to_budget: false,
        })
        setIsCustomService(false)
        setCustomServiceName("")
      } else {
        toast.error(result.error || "Failed to create bill")
      }
    } catch (error) {
      console.error("Error creating bill:", error)
      toast.error("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-center justify-center p-4 pointer-events-auto">
      <div className="bg-white rounded-lg w-full max-w-md max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-green-600 text-white p-4 rounded-t-lg flex items-center justify-between">
          <h2 className="text-lg font-semibold">Add Bill</h2>
          <button onClick={onClose} className="text-white hover:text-gray-200">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Content */}
        <div className="p-6 space-y-6">
          {/* Service Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Service Name</label>
            
            {!isCustomService ? (
              <div className="space-y-2">
                <Select
                  value={formData.service_name}
                  onValueChange={(value) => setFormData({ ...formData, service_name: value })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a service or add custom" />
                  </SelectTrigger>
                  <SelectContent className="z-[10001]">
                    <SelectItem value="electricity">⚡ Electricity</SelectItem>
                    <SelectItem value="water">💧 Water</SelectItem>
                    <SelectItem value="internet">🌐 Internet</SelectItem>
                    <SelectItem value="gas">🔥 Gas</SelectItem>
                    <SelectItem value="insurance">🛡️ Insurance</SelectItem>
                    <SelectItem value="rent">🏠 Rent</SelectItem>
                    <SelectItem value="phone">📱 Phone</SelectItem>
                    <SelectItem value="netflix">🎬 Netflix</SelectItem>
                    <SelectItem value="gym">💪 Gym</SelectItem>
                    <SelectItem value="other">📋 Other</SelectItem>
                  </SelectContent>
                </Select>
                
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsCustomService(true)}
                  className="w-full text-green-600 border-green-600 hover:bg-green-50"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Custom Service
                </Button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Input
                    placeholder="Enter custom service name"
                    value={customServiceName}
                    onChange={(e) => setCustomServiceName(e.target.value)}
                    className="flex-1"
                    required
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsCustomService(false)
                      setCustomServiceName("")
                      setFormData({ ...formData, service_name: "" })
                    }}
                    className="text-gray-600 border-gray-600 hover:bg-gray-50"
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-gray-500">Enter your custom service name</p>
              </div>
            )}
          </div>

          {/* Frequency */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Frequency</label>
            <Select
              value={formData.frequency}
              onValueChange={(value) => setFormData({ ...formData, frequency: value as "daily" | "weekly" | "monthly" | "yearly" })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select frequency" />
              </SelectTrigger>
              <SelectContent className="z-[10001]">
                <SelectItem value="daily">📅 Daily</SelectItem>
                <SelectItem value="weekly">📆 Weekly</SelectItem>
                <SelectItem value="monthly">🗓️ Monthly</SelectItem>
                <SelectItem value="yearly">📅 Yearly</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Due Date</label>
            <div className="relative">
              <Input
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                className="pr-12 appearance-none"
                required
                min={new Date().toISOString().split('T')[0]}
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <Calendar className="h-5 w-5 text-gray-400" />
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">Select when this bill is due</p>
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Amount (TZS)</label>
            <Input
              type="number"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              min="0"
              step="0.01"
              required
            />
          </div>

          {/* Financial Account (Optional) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Financial Account (Optional)</label>
            <Select
              value={formData.account_id || "none"}
              onValueChange={(value) => setFormData({ ...formData, account_id: value === "none" ? "" : value })}
              disabled={accountsLoading}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={accountsLoading ? "Loading accounts..." : "Select account (optional)"} />
              </SelectTrigger>
              <SelectContent className="z-[10001]">
                <SelectItem value="none">No account linked</SelectItem>
                {accounts.map((account) => (
                  <SelectItem key={account.id} value={account.id}>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {account.account_name}
                      </span>
                      <span className="text-xs text-gray-500">
                        {account.account_type} • Balance: {formatCurrency(account.balance)}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500 mt-1">
              {accountsLoading ? "Loading accounts..." : `Link this bill to a specific financial account (${accounts.length} available)`}
            </p>
          </div>

          {/* Debug Information */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="text-sm">
              <p><strong>Debug Info:</strong></p>
              <p>• Accounts Loaded: {accounts.length}</p>
              <p>• Accounts Loading: {accountsLoading ? 'Yes' : 'No'}</p>
              <p>• Modal State: {isOpen ? 'Open' : 'Closed'}</p>
              <p>• Selected Account: {formData.account_id || 'None'}</p>
              <p>• Selected Frequency: {formData.frequency}</p>
            </div>
            {accounts.length > 0 && (
              <div className="text-xs mt-2">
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

          {/* Budget Integration */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="add_to_budget"
                checked={formData.add_to_budget}
                onChange={(e) => setFormData({ ...formData, add_to_budget: e.target.checked })}
                className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div className="flex-1">
                <label htmlFor="add_to_budget" className="text-sm font-medium text-blue-800">
                  Add to Budget Items
                </label>
                <p className="text-xs text-blue-600 mt-1">
                  This bill will be automatically added to your expected spending budget. 
                  It will be removed from the budget once marked as paid on the due date.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <Button 
              onClick={handleSave} 
              disabled={loading}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save'
              )}
            </Button>
            <Button
              onClick={onClose}
              disabled={loading}
              variant="outline"
              className="flex-1 border-green-600 text-green-600 hover:bg-green-50 bg-transparent disabled:opacity-50"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
