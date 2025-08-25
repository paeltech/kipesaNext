"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useState } from "react"

export function PaymentCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2023, 8, 1)) // September 2023

  const daysOfWeek = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]

  const generateCalendarDays = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()

    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)

    const firstDayOfWeek = (firstDay.getDay() + 6) % 7

    const days = []

    const prevMonth = new Date(year, month - 1, 0)
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      days.push({
        day: prevMonth.getDate() - i,
        isCurrentMonth: false,
        date: new Date(year, month - 1, prevMonth.getDate() - i),
      })
    }

    for (let day = 1; day <= lastDay.getDate(); day++) {
      const currentDay = new Date(year, month, day)
      days.push({
        day,
        isCurrentMonth: true,
        date: currentDay,
        isOverdue: day === 1 && month === 8,
        isDue: day === 5 && month === 8,
        isUpcoming: day === 30 && month === 8,
      })
    }

    const remainingDays = 42 - days.length
    for (let day = 1; day <= remainingDays; day++) {
      days.push({
        day,
        isCurrentMonth: false,
        date: new Date(year, month + 1, day),
      })
    }

    return days
  }

  const calendarDays = generateCalendarDays(currentDate)

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const navigateToToday = () => {
    setCurrentDate(new Date())
  }

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
  }

  const reminders = [
    {
      name: "Healthcare",
      amount: "TZS 50,000",
      icon: "🏥",
      color: "bg-blue-100 text-blue-600",
    },
    {
      name: "Netflix",
      amount: "TZS 20,000",
      icon: "N",
      color: "bg-red-100 text-red-600",
    },
  ]

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">Payment reminders</CardTitle>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={() => navigateMonth("prev")}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={navigateToToday} className="min-w-[80px]">
              <span className="text-sm font-medium">{formatMonthYear(currentDate)}</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => navigateMonth("next")}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-6">
          <div className="grid grid-cols-7 gap-1 mb-2">
            {daysOfWeek.map((day) => (
              <div key={day} className="text-center text-xs font-medium text-gray-500 py-2">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((date, index) => (
              <button
                key={index}
                className={`
                  aspect-square flex items-center justify-center text-sm rounded-lg transition-colors
                  ${!date.isCurrentMonth ? "text-gray-300" : "text-gray-900"}
                  ${date.isOverdue ? "bg-red-100 text-red-600" : ""}
                  ${date.isDue ? "bg-blue-100 text-blue-600" : ""}
                  ${date.isUpcoming ? "bg-green-100 text-green-600" : ""}
                  hover:bg-gray-100
                `}
                onClick={() => console.log("[v0] Selected date:", date.date)}
              >
                {date.day}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs mb-6">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
            <span>Overdue</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full" />
            <span>Due</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <span>Upcoming</span>
          </div>
        </div>

        <div className="space-y-3">
          {reminders.map((reminder, index) => (
            <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div
                className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${reminder.color}`}
              >
                {reminder.icon}
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">{reminder.name}</p>
                <p className="text-sm text-gray-600">{reminder.amount}</p>
              </div>
              <div className="w-2 h-2 bg-orange-400 rounded-full" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
