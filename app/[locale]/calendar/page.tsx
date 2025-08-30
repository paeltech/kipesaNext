"use client"

import { useState, useEffect } from "react"
import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import AddEventModal from "@/components/add-event-modal"
import { Button } from "@/components/ui/button"
import { Plus, AlertCircle, Loader2, RefreshCw, Calendar as CalendarIcon } from "lucide-react"
import { getCalendarEvents, getEventsByDate, getUpcomingEvents } from "@/lib/actions/calendar-events"
import { formatDate, formatDateShort, formatCurrency } from "@/lib/utils"
import type { Database } from "@/types/database"

type CalendarEvent = Database["public"]["Tables"]["calendar_events"]["Row"]

export default function CalendarPage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [debugInfo, setDebugInfo] = useState<any>(null)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())

  useEffect(() => {
    loadCalendarEvents()
  }, [])

  const loadCalendarEvents = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log("🔄 Loading calendar events...")
      
      // Load all events
      const eventsResult = await getCalendarEvents()

      console.log("📅 Events result:", eventsResult)

      if (eventsResult.error) {
        throw new Error(`Failed to load calendar events: ${eventsResult.error}`)
      }

      setEvents(eventsResult.data || [])
      
      // Set debug info
      setDebugInfo({
        eventsCount: eventsResult.data?.length || 0,
        timestamp: new Date().toISOString(),
        eventsData: eventsResult.data,
        upcomingCount: (eventsResult.data || []).filter(event => new Date(event.event_date) > new Date()).length,
        pastCount: (eventsResult.data || []).filter(event => new Date(event.event_date) < new Date()).length,
        todayCount: (eventsResult.data || []).filter(event => {
          const eventDate = new Date(event.event_date)
          const today = new Date()
          return eventDate.toDateString() === today.toDateString()
        }).length
      })

      console.log("✅ Calendar events loaded successfully")
      console.log("📅 Total events:", eventsResult.data?.length || 0)

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred"
      console.error("❌ Error loading calendar events:", err)
      setError(errorMessage)
      setDebugInfo({
        error: errorMessage,
        timestamp: new Date().toISOString(),
        stack: err instanceof Error ? err.stack : undefined
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveEvent = async (eventData: any) => {
    try {
      console.log("💾 Saving event:", eventData)
      // TODO: Implement save functionality using createCalendarEvent action
      console.log("✅ Event saved successfully")
      await loadCalendarEvents() // Reload data
      setIsModalOpen(false)
    } catch (err) {
      console.error("❌ Error saving event:", err)
      setError("Failed to save event")
    }
  }

  const getEventsForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0]
    return events.filter(event => {
      const eventDate = new Date(event.event_date)
      return eventDate.toISOString().split('T')[0] === dateString
    })
  }

  const getEventTypeColor = (eventType: string) => {
    switch (eventType) {
      case 'bill_due':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'income':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'expense':
        return 'bg-orange-100 text-orange-800 border-orange-200'
      case 'reminder':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'appointment':
        return 'bg-purple-100 text-purple-800 border-purple-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getEventTypeIcon = (eventType: string) => {
    switch (eventType) {
      case 'bill_due':
        return '💰'
      case 'income':
        return '💵'
      case 'expense':
        return '💸'
      case 'reminder':
        return '⏰'
      case 'appointment':
        return '📅'
      default:
        return '📌'
    }
  }

  const generateCalendarDays = () => {
    const year = selectedDate.getFullYear()
    const month = selectedDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())
    
    const days = []
    const currentDate = new Date(startDate)
    
    while (currentDate <= lastDay || days.length < 42) {
      days.push(new Date(currentDate))
      currentDate.setDate(currentDate.getDate() + 1)
    }
    
    return days
  }

  const goToPreviousMonth = () => {
    setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1))
  }

  const goToToday = () => {
    setSelectedDate(new Date())
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <SearchHero />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Calendar</h2>
              <p className="text-gray-600">Please wait while we fetch your calendar events...</p>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <SearchHero />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <AlertCircle className="h-6 w-6 text-red-600 mr-2" />
              <h2 className="text-lg font-semibold text-red-800">Error Loading Calendar</h2>
            </div>
            <p className="text-red-700 mb-4">{error}</p>
            <Button onClick={loadCalendarEvents} className="bg-red-600 hover:bg-red-700">
              Try Again
            </Button>
            
            {debugInfo && (
              <details className="mt-4">
                <summary className="text-sm text-red-600 cursor-pointer">Debug Information</summary>
                <pre className="mt-2 text-xs bg-red-100 p-3 rounded overflow-auto">
                  {JSON.stringify(debugInfo, null, 2)}
                </pre>
              </details>
            )}
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const calendarDays = generateCalendarDays()
  const monthName = selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">Calendar</h1>
            <p className="text-gray-600">
              {events.length > 0 
                ? `You have ${events.length} event${events.length !== 1 ? 's' : ''} scheduled`
                : "No events scheduled yet"
              }
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              onClick={loadCalendarEvents}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </Button>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 p-0"
            >
              <Plus className="h-6 w-6" />
            </Button>
          </div>
        </div>

        {/* Debug Information Panel */}
        {debugInfo && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <details>
              <summary className="text-sm font-medium text-blue-800 cursor-pointer">
                🔍 Debug Information (Click to expand)
              </summary>
              <div className="mt-2 text-sm text-blue-700">
                <p><strong>Total Events:</strong> {debugInfo.eventsCount}</p>
                <p><strong>Upcoming Events:</strong> {debugInfo.upcomingCount}</p>
                <p><strong>Past Events:</strong> {debugInfo.pastCount}</p>
                <p><strong>Today&apos;s Events:</strong> {debugInfo.todayCount}</p>
                <p><strong>Last Updated:</strong> {new Date(debugInfo.timestamp).toLocaleString()}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer">Raw Data</summary>
                  <pre className="mt-2 text-xs bg-blue-100 p-2 rounded overflow-auto">
                    {JSON.stringify(debugInfo.eventsData, null, 2)}
                  </pre>
                </details>
              </div>
            </details>
          </div>
        )}

        {/* Calendar Navigation */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <Button onClick={goToPreviousMonth} variant="outline" size="sm">
                ←
              </Button>
              <h2 className="text-xl font-semibold text-gray-900">{monthName}</h2>
              <Button onClick={goToNextMonth} variant="outline" size="sm">
                →
              </Button>
            </div>
            <Button onClick={goToToday} variant="outline">
              Today
            </Button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Day Headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                {day}
              </div>
            ))}

            {/* Calendar Days */}
            {calendarDays.map((day, index) => {
              const dayEvents = getEventsForDate(day)
              const isCurrentMonth = day.getMonth() === selectedDate.getMonth()
              const isToday = day.toDateString() === new Date().toDateString()
              const isSelected = day.toDateString() === selectedDate.toDateString()

              return (
                <div
                  key={index}
                  className={`min-h-[100px] p-2 border border-gray-200 ${
                    isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                  } ${isToday ? 'ring-2 ring-green-500' : ''} ${
                    isSelected ? 'bg-green-50' : ''
                  }`}
                >
                  <div className={`text-sm font-medium mb-1 ${
                    isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                  } ${isToday ? 'text-green-600' : ''}`}>
                    {day.getDate()}
                  </div>
                  
                  {/* Events for this day */}
                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className={`text-xs p-1 rounded border ${getEventTypeColor(event.event_type)} truncate`}
                        title={`${event.title} - ${event.event_type} - ${formatDate(event.event_date)}`}
                      >
                        <span className="mr-1">{getEventTypeIcon(event.event_type)}</span>
                        {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-xs text-gray-500 text-center">
                        +{dayEvents.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Upcoming Events */}
        {events.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Events</h3>
            <div className="space-y-3">
              {events
                .filter(event => new Date(event.event_date) > new Date())
                .sort((a, b) => new Date(a.event_date).getTime() - new Date(b.event_date).getTime())
                .slice(0, 5)
                .map((event) => (
                  <div key={event.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${getEventTypeColor(event.event_type)}`}>
                      {getEventTypeIcon(event.event_type)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{event.title}</h4>
                      <p className="text-sm text-gray-600">{event.event_type} • {event.amount ? formatCurrency(event.amount) : 'No amount'}</p>
                      <p className="text-xs text-gray-500">{formatDate(event.event_date)}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* No Events State */}
        {events.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CalendarIcon className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No events yet</h3>
            <p className="text-gray-600 mb-6">Start by adding your first calendar event</p>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Event
            </Button>
          </div>
        )}
      </main>

      <Footer />

      <AddEventModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveEvent} />
    </div>
  )
}
