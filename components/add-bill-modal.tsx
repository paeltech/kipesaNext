"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { X, Calendar } from "lucide-react"

interface AddBillModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (billData: any) => void
}

export default function AddBillModal({ isOpen, onClose, onSave }: AddBillModalProps) {
  const [formData, setFormData] = useState({
    service: "",
    repeatTime: "",
    repeatEvery: "",
    dayOfMonth: "",
    ends: "never",
    amount: "",
    accountNumber: "",
    paymentAccount: "",
    addAsBudget: false,
  })

  const handleSave = () => {
    onSave(formData)
    onClose()
    // Reset form
    setFormData({
      service: "",
      repeatTime: "",
      repeatEvery: "",
      dayOfMonth: "",
      ends: "never",
      amount: "",
      accountNumber: "",
      paymentAccount: "",
      addAsBudget: false,
    })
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
          {/* Service */}
          <div>
            <Select value={formData.service} onValueChange={(value) => setFormData({ ...formData, service: value })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="electricity">Electricity</SelectItem>
                <SelectItem value="water">Water</SelectItem>
                <SelectItem value="internet">Internet</SelectItem>
                <SelectItem value="gas">Gas</SelectItem>
                <SelectItem value="insurance">Insurance</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Recurrence Rule */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-4">Recurrence Rule</h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <Select
                value={formData.repeatTime}
                onValueChange={(value) => setFormData({ ...formData, repeatTime: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Repeat time" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>

              <Select
                value={formData.repeatEvery}
                onValueChange={(value) => setFormData({ ...formData, repeatEvery: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Repeat every" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1</SelectItem>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                  <SelectItem value="6">6</SelectItem>
                  <SelectItem value="12">12</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="relative">
              <Input
                placeholder="Select day of month"
                value={formData.dayOfMonth}
                onChange={(e) => setFormData({ ...formData, dayOfMonth: e.target.value })}
                className="pr-10"
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            </div>
          </div>

          {/* Ends */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">Ends</h3>
            <div className="flex space-x-6">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="ends"
                  value="never"
                  checked={formData.ends === "never"}
                  onChange={(e) => setFormData({ ...formData, ends: e.target.value })}
                  className="mr-2"
                />
                Never
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="ends"
                  value="on"
                  checked={formData.ends === "on"}
                  onChange={(e) => setFormData({ ...formData, ends: e.target.value })}
                  className="mr-2"
                />
                On
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="ends"
                  value="after"
                  checked={formData.ends === "after"}
                  onChange={(e) => setFormData({ ...formData, ends: e.target.value })}
                  className="mr-2"
                />
                After
              </label>
            </div>
          </div>

          {/* Amount and Account Number */}
          <div className="grid grid-cols-2 gap-4">
            <Input
              placeholder="Amount"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            />
            <Input
              placeholder="Account number"
              value={formData.accountNumber}
              onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
            />
          </div>

          {/* Payment Account */}
          <div>
            <Select
              value={formData.paymentAccount}
              onValueChange={(value) => setFormData({ ...formData, paymentAccount: value })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Payment account" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="azania">Azania Bank</SelectItem>
                <SelectItem value="crdb">CRDB Bank</SelectItem>
                <SelectItem value="dtb">DTB Bank</SelectItem>
                <SelectItem value="ncba">NCBA Bank</SelectItem>
                <SelectItem value="absa">Absa Bank</SelectItem>
                <SelectItem value="ecobank">Ecobank</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Add as Budget */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="addAsBudget"
              checked={formData.addAsBudget}
              onChange={(e) => setFormData({ ...formData, addAsBudget: e.target.checked })}
              className="mr-3"
            />
            <label htmlFor="addAsBudget" className="text-sm text-gray-700">
              Add as budget
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <Button onClick={handleSave} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
              Save
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-green-600 text-green-600 hover:bg-green-50 bg-transparent"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
