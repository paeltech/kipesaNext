"use client"

import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Plus, ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"
import AddEventModal from "@/components/add-event-modal"

const events = {
  "01": [{ name: "Investment", type: "overdue", color: "bg-red-500" }],
  "05": [
    { name: "Taifa Gas", type: "overdue", color: "bg-red-500" },
    { name: "Vacation", type: "overdue", color: "bg-red-500" },
  ],
  "19": [{ name: "Reminder 1", type: "reminder", color: "bg-green-500" }],
  "22": [
    { name: "Healthcare", type: "due", color: "bg-orange-500" },
    { name: "Netflix", type: "due", color: "bg-orange-500" },
  ],
  "24": [{ name: "Reminder 2", type: "reminder", color: "bg-green-500" }],
  "30": [{ name: "Insurance", type: "upcoming", color: "bg-blue-500" }],
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2023, 8)) // September 2023
  const [viewMode, setViewMode] = useState<"Month" | "Week" | "Day">("Month")
  const [isModalOpen, setIsModalOpen] = useState(false)

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay()
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
  }

  const renderCalendarDays = () => {
    const days = []
    const prevMonthDays = new Date(currentDate.getFullYear(), currentDate.getMonth(), 0).getDate()

    // Previous month days
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      days.push(
        <div key={`prev-${prevMonthDays - i}`} className="h-24 p-2 text-gray-400 bg-gray-50">
          <span className="text-sm">{prevMonthDays - i}</span>
        </div>,
      )
    }

    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
      const dayKey = day.toString().padStart(2, "0")
      const dayEvents = events[dayKey] || []

      days.push(
        <div key={day} className="h-24 p-2 border border-gray-200 bg-white hover:bg-gray-50">
          <span className="text-sm font-medium">{day}</span>
          <div className="mt-1 space-y-1">
            {dayEvents.map((event, index) => (
              <div key={index} className={`${event.color} text-white text-xs px-2 py-1 rounded truncate`}>
                {event.name}
              </div>
            ))}
          </div>
        </div>,
      )
    }

    // Next month days to fill the grid
    const totalCells = Math.ceil((firstDayOfMonth + daysInMonth) / 7) * 7
    const remainingCells = totalCells - (firstDayOfMonth + daysInMonth)

    for (let day = 1; day <= remainingCells; day++) {
      days.push(
        <div key={`next-${day}`} className="h-24 p-2 text-gray-400 bg-gray-50">
          <span className="text-sm">{day}</span>
        </div>,
      )
    }

    return days
  }

  const handleSaveEvent = (eventData: any) => {
    console.log("[v0] Event saved:", eventData)
    // Here you would typically save the event to your data store
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">Calendar</h1>
            <p className="text-gray-600">Let's add your event or reminders</p>
          </div>
          <Button
            className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 p-0"
            onClick={() => setIsModalOpen(true)}
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>

        <div className="bg-white rounded-lg shadow-sm border">
          {/* Calendar Header */}
          <div className="flex items-center justify-between p-6 border-b">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={previousMonth}>
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <h2 className="text-xl font-semibold">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <Button variant="ghost" onClick={nextMonth}>
                <ChevronRight className="h-5 w-5" />
              </Button>
            </div>

            <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
              {(["Month", "Week", "Day"] as const).map((mode) => (
                <Button
                  key={mode}
                  variant={viewMode === mode ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode(mode)}
                  className={viewMode === mode ? "bg-green-600 text-white" : ""}
                >
                  {mode}
                </Button>
              ))}
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="p-6">
            {/* Day headers */}
            <div className="grid grid-cols-7 gap-0 mb-2">
              {dayNames.map((day) => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-0 border border-gray-200">{renderCalendarDays()}</div>
          </div>

          {/* Legend */}
          <div className="px-6 pb-6">
            <div className="flex items-center justify-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-gray-600">Overdue</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span className="text-gray-600">Due</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-gray-600">Upcoming</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-gray-600">Reminders</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />

      {/* AddEventModal component */}
      <AddEventModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveEvent} />
    </div>
  )
}
