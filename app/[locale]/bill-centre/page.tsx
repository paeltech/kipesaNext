"use client"

import { useState, useEffect } from "react"
import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import AddBillModal from "@/components/add-bill-modal"
import { Button } from "@/components/ui/button"
import { Plus, AlertCircle, Loader2, RefreshCw } from "lucide-react"
import { getBills, getTotalBillsAmount } from "@/lib/actions/bills"
import { formatCurrency, formatDate } from "@/lib/utils"
import type { Database } from "@/types/database"

type Bill = Database["public"]["Tables"]["bills"]["Row"]

export default function BillCentrePage() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [bills, setBills] = useState<Bill[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [debugInfo, setDebugInfo] = useState<{
    billsCount: number
    totalAmount: number
    timestamp: string
    billsData: Bill[] | null
    overdueCount: number
    dueCount: number
    upcomingCount: number
  } | null>(null)
  const [totalAmount, setTotalAmount] = useState<number>(0)

  useEffect(() => {
    loadBills()
  }, [])

  const loadBills = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log("🔄 Loading bills...")
      
      // Load bills and total amount in parallel
      const [billsResult, totalResult] = await Promise.all([
        getBills(),
        getTotalBillsAmount()
      ])

      console.log("📋 Bills result:", billsResult)
      console.log("💰 Total amount result:", totalResult)

      if (billsResult.error) {
        throw new Error(`Failed to load bills: ${billsResult.error}`)
      }

      if (totalResult.error) {
        throw new Error(`Failed to load total amount: ${totalResult.error}`)
      }

      setBills(billsResult.data || [])
      setTotalAmount(totalResult.data || 0)
      
      // Set debug info
      setDebugInfo({
        billsCount: billsResult.data?.length || 0,
        totalAmount: totalResult.data || 0,
        timestamp: new Date().toISOString(),
        billsData: billsResult.data,
        overdueCount: (billsResult.data || []).filter(bill => bill.status === 'overdue').length,
        dueCount: (billsResult.data || []).filter(bill => bill.status === 'due').length,
        upcomingCount: (billsResult.data || []).filter(bill => bill.status === 'upcoming').length
      })

      console.log("✅ Bills loaded successfully")
      console.log("📋 Total bills:", billsResult.data?.length || 0)
      console.log("💰 Total amount:", formatCurrency(totalResult.data || 0))

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred"
      console.error("❌ Error loading bills:", err)
      setError(errorMessage)
      setDebugInfo({
        billsCount: 0,
        totalAmount: 0,
        timestamp: new Date().toISOString(),
        billsData: null,
        overdueCount: 0,
        dueCount: 0,
        upcomingCount: 0
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSaveBill = async (billData: { service_name: string; amount: number; due_date: string; frequency: string }) => {
    try {
      console.log("💾 Bill saved successfully:", billData)
      // The bill was already created by the modal, just reload the data
      await loadBills() // Reload data
      setIsModalOpen(false)
    } catch (err) {
      console.error("❌ Error refreshing bills:", err)
      setError("Failed to refresh bills")
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'overdue':
        return 'bg-red-500'
      case 'due':
        return 'bg-orange-500'
      case 'upcoming':
        return 'bg-blue-500'
      case 'paid':
        return 'bg-green-500'
      default:
        return 'bg-gray-500'
    }
  }

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'overdue':
        return 'bg-red-50'
      case 'due':
        return 'bg-orange-50'
      case 'upcoming':
        return 'bg-blue-50'
      case 'paid':
        return 'bg-green-50'
      default:
        return 'bg-gray-50'
    }
  }

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()
  }

  const getIconForBill = (billName: string) => {
    const name = billName.toLowerCase()
    if (name.includes('gas') || name.includes('fuel')) return '/gas-flame-icon-green.png'
    if (name.includes('health') || name.includes('medical')) return '/healthcare-cross-icon-blue.png'
    if (name.includes('insurance')) return '/insurance-shield-icon-green.png'
    if (name.includes('netflix') || name.includes('streaming')) return '/netflix-logo-red.png'
    if (name.includes('vacation') || name.includes('travel')) return '/vacation-umbrella-icon-purple.png'
    if (name.includes('investment') || name.includes('stock')) return '/investment-icon-blue.png'
    return '/placeholder-logo.png'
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
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Bills</h2>
              <p className="text-gray-600">Please wait while we fetch your bill information...</p>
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
              <h2 className="text-lg font-semibold text-red-800">Error Loading Bills</h2>
            </div>
            <p className="text-red-700 mb-4">{error}</p>
            <Button onClick={loadBills} className="bg-red-600 hover:bg-red-700">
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">Bill Centre</h1>
            <p className="text-gray-600">
              {bills.length > 0 
                ? `You have ${bills.length} bill${bills.length !== 1 ? 's' : ''} totaling ${formatCurrency(totalAmount)}`
                : "No bills linked yet"
              }
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              onClick={loadBills}
              variant="outline"
              className="flex items-center space-x-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Refresh</span>
            </Button>
            <div className="flex items-center space-x-4 text-sm">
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
            </div>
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
                <p><strong>Total Bills:</strong> {debugInfo.billsCount}</p>
                <p><strong>Total Amount:</strong> {formatCurrency(debugInfo.totalAmount)}</p>
                <p><strong>Overdue:</strong> {debugInfo.overdueCount}</p>
                <p><strong>Due:</strong> {debugInfo.dueCount}</p>
                <p><strong>Upcoming:</strong> {debugInfo.upcomingCount}</p>
                <p><strong>Last Updated:</strong> {new Date(debugInfo.timestamp).toLocaleString()}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer">Raw Data</summary>
                  <pre className="mt-2 text-xs bg-blue-100 p-2 rounded overflow-auto">
                    {JSON.stringify(debugInfo.billsData, null, 2)}
                  </pre>
                </details>
              </div>
            </details>
          </div>
        )}

        {bills.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bills.map((bill) => (
              <div key={bill.id} className={`${getStatusBgColor(bill.status)} rounded-lg p-6 relative`}>
                <div className={`absolute top-4 right-4 w-3 h-3 ${getStatusColor(bill.status)} rounded-full`}></div>
                <div className="flex items-center space-x-3 mb-4">
                  <img 
                    src={getIconForBill(bill.service_name)} 
                    alt={bill.service_name} 
                    className="w-12 h-12 rounded-lg" 
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900">{bill.service_name}</h3>
                    <p className="text-2xl font-bold text-gray-900">{formatCurrency(bill.amount)}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">
                    <strong>Due date:</strong> {formatDate(bill.due_date)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Status:</strong> {getStatusText(bill.status)}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Frequency:</strong> {bill.frequency}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="h-12 w-12 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No bills yet</h3>
            <p className="text-gray-600 mb-6">Start by adding your first bill to track your expenses</p>
            <Button
              onClick={() => setIsModalOpen(true)}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Bill
            </Button>
          </div>
        )}
      </main>

      <Footer />

      <AddBillModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveBill} />
    </div>
  )
}
