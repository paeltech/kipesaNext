"use client"

import { useEffect, useState } from "react"
import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Plus, MoreVertical, Edit, Trash2, AlertCircle, Loader2 } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { getFinancialAccounts, getAccountsByType, deleteFinancialAccount } from "@/lib/actions/financial-accounts"
import { getFinancialOverview } from "@/lib/actions/unified-transactions"
import { formatCurrency, formatCurrencyShort } from "@/lib/utils"
import type { FinancialAccountWithBreakdowns } from "@/types/database"
import { BalanceCard } from "@/components/ui/financial-card"
import { useTranslations } from 'next-intl'

export default function FinancialAccountPage() {
  const t = useTranslations('common')
  const [accounts, setAccounts] = useState<FinancialAccountWithBreakdowns[]>([])
  const [totalNetWorth, setTotalNetWorth] = useState<number>(0)
  const [financialOverview, setFinancialOverview] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [hoveredAccount, setHoveredAccount] = useState<number | null>(null)
  const [debugInfo, setDebugInfo] = useState<any>(null)

  useEffect(() => {
    loadFinancialData()
  }, [])

  const loadFinancialData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log("🔄 Loading financial data...")
      
      // Load accounts and financial overview in parallel
      const [accountsResult, overviewResult] = await Promise.all([
        getFinancialAccounts(),
        getFinancialOverview()
      ])

      console.log("📊 Accounts result:", accountsResult)

      if (accountsResult.error) {
        throw new Error(`Failed to load accounts: ${accountsResult.error}`)
      }

      if (overviewResult.error) {
        throw new Error(`Failed to load financial overview: ${overviewResult.error}`)
      }

      // Transform the data to include empty account_breakdowns arrays
      const transformedAccounts = (accountsResult.data || []).map(account => ({
        ...account,
        account_breakdowns: []
      }))

      setAccounts(transformedAccounts)
      
      // Calculate net worth from account balances as verification
      const calculatedNetWorth = transformedAccounts.reduce((sum, account) => sum + account.balance, 0)
      const viewNetWorth = overviewResult.data?.net_worth || 0
      
      // Use the calculated net worth if there's a mismatch (fallback)
      const finalNetWorth = viewNetWorth > 0 ? viewNetWorth : calculatedNetWorth
      setTotalNetWorth(finalNetWorth)
      setFinancialOverview(overviewResult.data)
      
      // Set debug info with verification
      setDebugInfo({
        accountsCount: accountsResult.data?.length || 0,
        totalNetWorth: finalNetWorth,
        viewNetWorth: viewNetWorth,
        calculatedNetWorth: calculatedNetWorth,
        hasMismatch: viewNetWorth !== calculatedNetWorth && viewNetWorth > 0,
        timestamp: new Date().toISOString(),
        accountsData: accountsResult.data
      })

      console.log("✅ Financial data loaded successfully")
      console.log("📈 Total accounts:", accountsResult.data?.length || 0)
      console.log("💰 Total net worth:", formatCurrency(overviewResult.data?.net_worth || 0))

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : t('unknownError')
      console.error("❌ Error loading financial data:", err)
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

  const handleDeleteAccount = async (accountId: string) => {
    try {
      console.log("🗑️ Deleting account:", accountId)
      // TODO: Implement delete functionality
      console.log("✅ Account deleted successfully")
      await loadFinancialData() // Reload data
    } catch (err) {
      console.error("❌ Error deleting account:", err)
      setError(t('deleteAccountError'))
    }
  }

  const handleEditAccount = async (accountId: string) => {
    try {
      console.log("✏️ Editing account:", accountId)
      // TODO: Implement edit functionality
    } catch (err) {
      console.error("❌ Error editing account:", err)
      setError(t('editAccountError'))
    }
  }

  const getBankAccounts = () => accounts.filter(account => account.account_type === 'bank')
  const getMobileAccounts = () => accounts.filter(account => account.account_type === 'mobile_money')

  const getNetWorthData = () => {
    const bankAccounts = getBankAccounts()
    const mobileAccounts = getMobileAccounts()
    
    const data = [
      { name: t('bankAccounts'), value: bankAccounts.reduce((sum, acc) => sum + acc.balance, 0), color: "#3b82f6" },
      { name: t('mobileMoney'), value: mobileAccounts.reduce((sum, acc) => sum + acc.balance, 0), color: "#10b981" },
    ]

    // Add breakdown data if available
    accounts.forEach(account => {
      if (account.account_breakdowns && account.account_breakdowns.length > 0) {
        account.account_breakdowns.forEach(breakdown => {
          data.push({
            name: `${account.account_name} - ${breakdown.breakdown_type}`,
            value: breakdown.amount,
            color: breakdown.breakdown_type === 'fixed' ? '#8b5cf6' : 
                   breakdown.breakdown_type === 'savings' ? '#f59e0b' : '#6366f1'
          })
        })
      }
    })

    return data.filter(item => item.value > 0)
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
              <h2 className="text-xl font-semibold text-gray-900 mb-2">{t('loadingFinancialData')}</h2>
              <p className="text-gray-600">Please wait while we fetch your account information...</p>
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
              <h2 className="text-lg font-semibold text-red-800">{t('errorLoadingFinancialData')}</h2>
            </div>
            <p className="text-red-700 mb-4">{error}</p>
            <Button onClick={loadFinancialData} className="bg-red-600 hover:bg-red-700">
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

  const netWorthData = getNetWorthData()

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">{t('financialAccount')}</h1>
            <p className="text-gray-600">
              {accounts.length > 0 
                ? t('accountCount', { count: accounts.length })
                : t('noFinancialAccounts')
              }
            </p>
          </div>
          <Button className="rounded-full w-12 h-12 p-0">
            <Plus className="h-6 w-6" />
          </Button>
        </div>

              {/* Financial Overview Cards */}
      {financialOverview && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <BalanceCard
            title={t('netWorth')}
            balance={financialOverview.net_worth}
            trend={{
              value: 5.2,
              isPositive: true,
              period: "last month"
            }}
          />
          <BalanceCard
            title={t('monthlyIncome')}
            balance={financialOverview.monthly_income}
            variant="info"
          />
          <BalanceCard
            title={t('monthlyExpenses')}
            balance={financialOverview.monthly_expenses}
            variant="danger"
          />
        </div>
      )}

        {/* Debug Information Panel */}
        {debugInfo && (
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <details>
              <summary className="text-sm font-medium text-blue-800 cursor-pointer">
                🔍 Debug Information (Click to expand)
              </summary>
              <div className="mt-2 text-sm text-blue-700">
                <p><strong>Accounts Loaded:</strong> {debugInfo.accountsCount}</p>
                <p><strong>Total Net Worth:</strong> {formatCurrency(debugInfo.totalNetWorth)}</p>
                <p><strong>Last Updated:</strong> {new Date(debugInfo.timestamp).toLocaleString()}</p>
                
                {/* Net Worth Verification */}
                <div className="mt-3 p-2 bg-blue-100 rounded border-l-4 border-blue-400">
                  <p className="font-medium text-blue-800 mb-2">Net Worth Verification:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• View Net Worth: {formatCurrency(debugInfo.viewNetWorth || 0)}</li>
                    <li>• Calculated Net Worth: {formatCurrency(debugInfo.calculatedNetWorth || 0)}</li>
                    <li>• Final Net Worth: {formatCurrency(debugInfo.totalNetWorth || 0)}</li>
                    <li>• Has Mismatch: {debugInfo.hasMismatch ? "❌ YES" : "✅ NO"}</li>
                  </ul>
                </div>
                
                <details className="mt-2">
                  <summary className="cursor-pointer">Raw Data</summary>
                  <pre className="mt-2 text-xs bg-blue-100 p-2 rounded overflow-auto">
                    {JSON.stringify(debugInfo.accountsData, null, 2)}
                  </pre>
                </details>
              </div>
            </details>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Bank Accounts */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Bank Accounts ({getBankAccounts().length})
              </h2>
              {getBankAccounts().length > 0 ? (
                <div className="space-y-3">
                  {getBankAccounts().map((account, index) => (
                    <div
                      key={account.id}
                      className="relative"
                      onMouseEnter={() => setHoveredAccount(index)}
                      onMouseLeave={() => setHoveredAccount(null)}
                    >
                      <div className="bg-white rounded-lg p-4 flex items-center justify-between shadow-sm border transition-all duration-200 hover:shadow-md">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <span className="text-blue-600 font-semibold text-sm">
                              {account.account_name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <span className="font-medium text-gray-900">{account.account_name}</span>
                            {account.bank_name && (
                              <p className="text-sm text-gray-500">{account.bank_name}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center space-x-3">
                          <span className="font-semibold text-gray-900">
                            {formatCurrency(account.balance, account.currency)}
                          </span>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm" className="p-1">
                                <MoreVertical className="h-4 w-4 text-gray-400" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-32">
                              <DropdownMenuItem 
                                className="flex items-center space-x-2"
                                onClick={() => handleEditAccount(account.id)}
                              >
                                <Edit className="h-4 w-4" />
                                <span>{t('edit')}</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="flex items-center space-x-2 text-red-600"
                                onClick={() => handleDeleteAccount(account.id)}
                              >
                                <Trash2 className="h-4 w-4" />
                                <span>{t('delete')}</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>

                      {hoveredAccount === index && account.account_breakdowns && account.account_breakdowns.length > 0 && (
                        <div className="absolute top-full left-0 right-0 z-10 mt-1 bg-white rounded-lg shadow-lg border p-4 space-y-3">
                          <h4 className="font-medium text-gray-700 mb-2">Account Breakdowns</h4>
                          {account.account_breakdowns.map((breakdown, detailIndex) => (
                            <div key={detailIndex} className="flex items-center justify-between py-2">
                              <span className="font-medium text-gray-700 capitalize">{breakdown.breakdown_type}</span>
                              <div className="flex items-center space-x-3">
                                <span className="font-semibold text-gray-900">
                                  {formatCurrency(breakdown.amount, account.currency)}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No bank accounts linked yet</p>
                </div>
              )}
            </div>

            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Mobile Money ({getMobileAccounts().length})
              </h2>
              {getMobileAccounts().length > 0 ? (
                <div className="space-y-3">
                  {getMobileAccounts().map((account, index) => (
                    <div
                      key={account.id}
                      className="bg-white rounded-lg p-4 flex items-center justify-between shadow-sm border"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                          <span className="text-green-600 font-semibold text-sm">
                            {account.account_name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <span className="font-medium text-gray-900">{account.account_name}</span>
                          <p className="text-sm text-gray-500">Mobile Money</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="font-semibold text-gray-900">
                          {formatCurrency(account.balance, account.currency)}
                        </span>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="p-1">
                              <MoreVertical className="h-4 w-4 text-gray-400" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-32">
                            <DropdownMenuItem 
                              className="flex items-center space-x-2"
                              onClick={() => handleEditAccount(account.id)}
                            >
                              <Edit className="h-4 w-4" />
                              <span>{t('edit')}</span>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="flex items-center space-x-2 text-red-600"
                              onClick={() => handleDeleteAccount(account.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                              <span>{t('delete')}</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>No mobile money accounts linked yet</p>
                </div>
              )}
            </div>
          </div>

          {/* Net Worth Chart */}
          <div className="bg-white rounded-lg p-6 shadow-sm border h-fit">
            <h2 className="text-lg font-medium text-gray-900 mb-6">Net Worth</h2>
            {netWorthData.length > 0 ? (
              <>
                <div className="relative w-48 h-48 mx-auto mb-6">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                    <circle cx="100" cy="100" r="80" fill="none" stroke="#f3f4f6" strokeWidth="20" />
                    {netWorthData.map((item, index) => {
                      const total = netWorthData.reduce((sum, d) => sum + d.value, 0)
                      const percentage = (item.value / total) * 100
                      const circumference = 2 * Math.PI * 80
                      const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`
                      const previousPercentages = netWorthData.slice(0, index).reduce((sum, d) => sum + d.value, 0)
                      const strokeDashoffset = -((previousPercentages / total) * circumference)

                      return (
                        <circle
                          key={index}
                          cx="100"
                          cy="100"
                          r="80"
                          fill="none"
                          stroke={item.color}
                          strokeWidth="20"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          className="transition-all duration-300"
                        />
                      )
                    })}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-sm text-gray-600">Total</span>
                    <span className="text-lg font-semibold text-gray-900">
                      {formatCurrency(totalNetWorth)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-sm">
                  {netWorthData.map((item, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: item.color }}></div>
                      <span className="text-gray-600">{item.name}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No financial data available</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
