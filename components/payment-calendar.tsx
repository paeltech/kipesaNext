"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useState, useEffect } from "react"
import { formatCurrency } from "@/lib/utils"
import type { Database } from "@/types/database"

type Bill = Database["public"]["Tables"]["bills"]["Row"]
type CalendarEvent = Database["public"]["Tables"]["calendar_events"]["Row"]

interface PaymentCalendarProps {
  bills: Bill[]
  calendarEvents: CalendarEvent[]
  selectedMonth: string
  onMonthChange: (month: string) => void
}

export function PaymentCalendar({ bills, calendarEvents, selectedMonth, onMonthChange }: PaymentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [calendarDays, setCalendarDays] = useState<any[]>([])

  const daysOfWeek = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]

  // Update current date when selectedMonth changes
  useEffect(() => {
    if (selectedMonth) {
      const [year, month] = selectedMonth.split('-').map(Number)
      setCurrentDate(new Date(year, month - 1, 1))
    }
  }, [selectedMonth])

  // Generate calendar days with real data
  useEffect(() => {
    setCalendarDays(generateCalendarDays(currentDate))
  }, [currentDate, bills, calendarEvents])

  const generateCalendarDays = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()

    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)

    const firstDayOfWeek = (firstDay.getDay() + 6) % 7

    const days = []

    // Previous month days
    const prevMonth = new Date(year, month - 1, 0)
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      days.push({
        day: prevMonth.getDate() - i,
        isCurrentMonth: false,
        date: new Date(year, month - 1, prevMonth.getDate() - i),
        events: [],
        bills: []
      })
    }

    // Current month days
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const currentDay = new Date(year, month, day)
      
      // Get bills and events for this day
      const dayBills = bills.filter(bill => {
        if (!bill.is_active) return false
        const billDate = new Date(bill.due_date)
        return billDate.getDate() === day && 
               billDate.getMonth() === month && 
               billDate.getFullYear() === year
      })

      const dayEvents = calendarEvents.filter(event => {
        if (!event.is_active) return false
        const eventDate = new Date(event.event_date)
        return eventDate.getDate() === day && 
               eventDate.getMonth() === month && 
               eventDate.getFullYear() === year
      })

      // Determine status based on bills
      let status = 'normal'
      if (dayBills.length > 0) {
        const today = new Date()
        const hasOverdue = dayBills.some(bill => {
          const dueDate = new Date(bill.due_date)
          return dueDate < today && bill.status !== 'paid'
        })
        const hasDue = dayBills.some(bill => {
          const dueDate = new Date(bill.due_date)
          return dueDate.getTime() === today.getTime() && bill.status !== 'paid'
        })
        const hasUpcoming = dayBills.some(bill => {
          const dueDate = new Date(bill.due_date)
          return dueDate > today && bill.status !== 'paid'
        })

        if (hasOverdue) status = 'overdue'
        else if (hasDue) status = 'due'
        else if (hasUpcoming) status = 'upcoming'
      }

      days.push({
        day,
        isCurrentMonth: true,
        date: currentDay,
        events: dayEvents,
        bills: dayBills,
        status
      })
    }

    // Next month days
    const remainingDays = 42 - days.length
    for (let day = 1; day <= remainingDays; day++) {
      days.push({
        day,
        isCurrentMonth: false,
        date: new Date(year, month + 1, day),
        events: [],
        bills: []
      })
    }

    return days
  }

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      
      // Update the selectedMonth prop when navigating
      const monthStr = `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, '0')}`
      onMonthChange(monthStr)
      
      return newDate
    })
  }

  const navigateToToday = () => {
    const today = new Date()
    setCurrentDate(today)
    
    // Update the selectedMonth prop
    const monthStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`
    onMonthChange(monthStr)
  }

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    })
  }

  // Generate reminders from bills and events
  const generateReminders = () => {
    const reminders = []
    
    // Add overdue bills
    const overdueBills = bills.filter(bill => {
      if (!bill.is_active) return false
      const dueDate = new Date(bill.due_date)
      return dueDate < new Date() && bill.status !== 'paid'
    }).slice(0, 3) // Limit to 3

    overdueBills.forEach(bill => {
      reminders.push({
        name: bill.bill_name || 'Bill',
        amount: formatCurrency(bill.amount),
        icon: "📋",
        color: "bg-red-100 text-red-600",
        type: 'overdue'
      })
    })

    // Add upcoming bills
    const upcomingBills = bills.filter(bill => {
      if (!bill.is_active) return false
      const dueDate = new Date(bill.due_date)
      const today = new Date()
      const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
      return dueDate > today && dueDate <= nextWeek && bill.status !== 'paid'
    }).slice(0, 3 - reminders.length)

    upcomingBills.forEach(bill => {
      reminders.push({
        name: bill.bill_name || 'Bill',
        amount: formatCurrency(bill.amount),
        icon: "📅",
        color: "bg-blue-100 text-blue-600",
        type: 'upcoming'
      })
    })

    // Add calendar events
    const upcomingEvents = calendarEvents.filter(event => {
      if (!event.is_active) return false
      const eventDate = new Date(event.event_date)
      const today = new Date()
      const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
      return eventDate > today && eventDate <= nextWeek
    }).slice(0, 3 - reminders.length)

    upcomingEvents.forEach(event => {
      reminders.push({
        name: event.event_name || 'Event',
        amount: event.description || 'No description',
        icon: "🎯",
        color: "bg-green-100 text-green-600",
        type: 'event'
      })
    })

    return reminders
  }

  const reminders = generateReminders()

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
                  aspect-square flex items-center justify-center text-sm rounded-lg transition-colors relative
                  ${!date.isCurrentMonth ? "text-gray-300" : "text-gray-900"}
                  ${date.status === 'overdue' ? "bg-red-100 text-red-600" : ""}
                  ${date.status === 'due' ? "bg-blue-100 text-blue-600" : ""}
                  ${date.status === 'upcoming' ? "bg-green-100 text-green-600" : ""}
                  hover:bg-gray-100
                `}
                onClick={() => {
                  if (date.bills.length > 0 || date.events.length > 0) {
                    console.log("Date details:", {
                      date: date.date,
                      bills: date.bills,
                      events: date.events
                    })
                  }
                }}
              >
                {date.day}
                {/* Show indicators for days with bills or events */}
                {(date.bills.length > 0 || date.events.length > 0) && (
                  <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
                    <div className="w-1 h-1 bg-blue-500 rounded-full"></div>
                  </div>
                )}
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

        {reminders.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p>No upcoming payments or events</p>
          </div>
        ) : (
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
                <div className={`w-2 h-2 rounded-full ${
                  reminder.type === 'overdue' ? 'bg-red-400' :
                  reminder.type === 'upcoming' ? 'bg-blue-400' :
                  'bg-green-400'
                }`} />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
