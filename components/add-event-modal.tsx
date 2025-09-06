"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { X, ChevronDown, Calendar } from "lucide-react"

interface AddEventModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (eventData: any) => void
}

export default function AddEventModal({ isOpen, onClose, onSave }: AddEventModalProps) {
  const [service, setService] = useState("Other")
  const [serviceName, setServiceName] = useState("")
  const [repeatTime, setRepeatTime] = useState("Repeat time")
  const [repeatEvery, setRepeatEvery] = useState("Repeat every")
  const [dayOfMonth, setDayOfMonth] = useState("")
  const [endOption, setEndOption] = useState("Never")
  const [addAsBill, setAddAsBill] = useState(false)
  const [addAsBudget, setAddAsBudget] = useState(false)

  const handleSave = () => {
    const eventData = {
      service,
      serviceName,
      repeatTime,
      repeatEvery,
      dayOfMonth,
      endOption,
      addAsBill,
      addAsBudget,
    }
    onSave(eventData)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] pointer-events-auto">
      <div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-green-600 text-white p-4 rounded-t-lg flex items-center justify-between">
          <h2 className="text-lg font-semibold">Add Event</h2>
          <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-kipesa-green/20 p-1 h-auto">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Form Content */}
        <div className="p-6 space-y-6">
          {/* Service Dropdown */}
          <div className="space-y-2">
            <label className="text-sm text-gray-500">Service</label>
            <div className="relative">
              <select
                value={service}
                onChange={(e) => setService(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="Other">Other</option>
                <option value="Healthcare">Healthcare</option>
                <option value="Netflix">Netflix</option>
                <option value="Insurance">Insurance</option>
                <option value="Investment">Investment</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* New Service Name */}
          <div className="space-y-2">
            <input
              type="text"
              placeholder="New service name"
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          {/* Recurrence Rule */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Recurrence Rule</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="relative">
                <select
                  value={repeatTime}
                  onChange={(e) => setRepeatTime(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="Repeat time">Repeat time</option>
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
              </div>

              <div className="relative">
                <select
                  value={repeatEvery}
                  onChange={(e) => setRepeatEvery(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                >
                  <option value="Repeat every">Repeat every</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="6">6</option>
                  <option value="12">12</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
              </div>
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Select day of month"
                value={dayOfMonth}
                onChange={(e) => setDayOfMonth(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent pr-10"
              />
              <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>
          </div>

          {/* Ends */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">Ends</h3>
            <div className="space-y-2">
              {["Never", "On", "After"].map((option) => (
                <label key={option} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="endOption"
                    value={option}
                    checked={endOption === option}
                    onChange={(e) => setEndOption(e.target.value)}
                    className="w-4 h-4 text-green-600 border-gray-300 focus:ring-green-500"
                  />
                  <span className="text-gray-700">{option}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Checkboxes */}
          <div className="space-y-3">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={addAsBill}
                onChange={(e) => setAddAsBill(e.target.checked)}
                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <span className="text-gray-700">Add as bill</span>
            </label>

            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={addAsBudget}
                onChange={(e) => setAddAsBudget(e.target.checked)}
                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
              />
              <span className="text-gray-700">Add as budget</span>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <Button
              onClick={handleSave}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium"
            >
              Save
            </Button>
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-green-600 text-green-600 hover:bg-green-50 py-3 rounded-lg font-medium bg-transparent"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
