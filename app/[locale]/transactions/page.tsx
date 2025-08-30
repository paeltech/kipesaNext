"use client"

import { useEffect, useState } from "react"
import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Plus, MoreVertical, Edit, Trash2, AlertCircle, Loader2, Search, Filter, Calendar } from "lucide-react"
import { getUnifiedTransactions, getUnifiedTransactionSummary, deleteUnifiedTransaction, UnifiedTransactionWithRelations } from "@/lib/actions/unified-transactions"
import { formatCurrency, getCurrentMonth, getPreviousMonth } from "@/lib/utils"
import AddUnifiedTransactionModal from "@/components/add-unified-transaction-modal"
import { 
  BudgetUtilizationChart, 
  SpendingTrendChart, 
  CategoryComparisonChart 
} from "@/components/ui/financial-charts"
import { toast } from "sonner"
import { Label } from "@/components/ui/label"

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<UnifiedTransactionWithRelations[]>([])
  const [summary, setSummary] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<UnifiedTransactionWithRelations | null>(null)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  
  // Global filters
  const [globalFilter, setGlobalFilter] = useState<string>("current")
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("")
  const [typeFilter, setTypeFilter] = useState<string>("")
  const [dateFilter, setDateFilter] = useState("")

  useEffect(() => {
    loadTransactionData()
  }, [globalFilter, categoryFilter, typeFilter, dateFilter])

  const loadTransactionData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      console.log("🔄 Loading transaction data for filter:", globalFilter)
      
      // Determine the month to use based on global filter
      let targetMonth = getCurrentMonth()
      if (globalFilter === "previous") {
        targetMonth = getPreviousMonth()
      } else if (globalFilter === "next") {
        // Calculate next month
        const current = new Date()
        const nextMonth = new Date(current.getFullYear(), current.getMonth() + 1, 1)
        targetMonth = `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}`
      }
      
      // Load transactions and summary in parallel
      const [transactionsResult, summaryResult] = await Promise.all([
        getUnifiedTransactions(
          targetMonth, 
          categoryFilter === "all" ? undefined : categoryFilter || undefined, 
          typeFilter === "all" ? undefined : typeFilter || undefined
        ),
        getUnifiedTransactionSummary(targetMonth)
      ])

      console.log("📊 Transactions result:", transactionsResult)
      console.log("💰 Summary result:", summaryResult)

      if (transactionsResult.error) {
        throw new Error(`Failed to load transactions: ${transactionsResult.error}`)
      }

      if (summaryResult.error) {
        throw new Error(`Failed to load summary: ${summaryResult.error}`)
      }

      setTransactions(transactionsResult.data || [])
      setSummary(summaryResult.data)
      
      console.log("✅ Transaction data loaded successfully")
      console.log("📈 Total transactions:", transactionsResult.data?.length || 0)

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred"
      console.error("❌ Error loading transaction data:", err)
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTransaction = async (transactionId: string) => {
    try {
      console.log("🗑️ Deleting transaction:", transactionId)
      const result = await deleteUnifiedTransaction(transactionId)
      if (result.error) {
        throw new Error(`Failed to delete transaction: ${result.error}`)
      }
      toast.success("Transaction deleted successfully!")
      await loadTransactionData() // Reload data
    } catch (err) {
      console.error("❌ Error deleting transaction:", err)
      setError("Failed to delete transaction")
      toast.error("Failed to delete transaction")
    }
  }

  const handleEditTransaction = async (transaction: UnifiedTransactionWithRelations) => {
    try {
      console.log("✏️ Editing transaction:", transaction.id)
      setEditingTransaction(transaction)
      setIsEditModalOpen(true)
    } catch (err) {
      console.error("❌ Error editing transaction:", err)
      setError("Failed to edit transaction")
      toast.error("Failed to edit transaction")
    }
  }

  const handleSaveTransaction = async () => {
    await loadTransactionData()
    setIsModalOpen(false)
  }

  const handleUpdateTransaction = async () => {
    await loadTransactionData()
    setIsEditModalOpen(false)
    setEditingTransaction(null)
  }

  // Filter transactions based on search term
  const filteredTransactions = transactions.filter(transaction =>
    transaction.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    transaction.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Get unique categories for filter
  const uniqueCategories = Array.from(new Set(transactions.map(t => t.category).filter(Boolean)))

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <SearchHero />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <Loader2 className="h-12 w-12 animate-spin text-green-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading Transactions</h2>
              <p className="text-gray-600">Please wait while we fetch your transaction data...</p>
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
              <h2 className="text-lg font-semibold text-red-800">Error Loading Transactions</h2>
            </div>
            <p className="text-red-700 mb-4">{error}</p>
            <Button onClick={loadTransactionData} className="bg-red-600 hover:bg-red-700">
              Try Again
            </Button>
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
        {/* Header Section */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
            <p className="text-gray-600 mt-2">
              Track and manage all your financial transactions
            </p>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 p-0"
          >
            <Plus className="h-6 w-6" />
          </Button>
        </div>

        {/* Global Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Filter className="h-5 w-5 mr-2" />
              Global Filters
            </CardTitle>
            <CardDescription>
              Filter transactions by time period, category, and type
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Time Period Filter */}
              <div>
                <Label className="text-sm font-medium">Time Period</Label>
                <Select value={globalFilter} onValueChange={setGlobalFilter}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="previous">Previous Month</SelectItem>
                    <SelectItem value="current">Current Month</SelectItem>
                    <SelectItem value="next">Next Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Category Filter */}
              <div>
                <Label className="text-sm font-medium">Category</Label>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {uniqueCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Transaction Type Filter */}
              <div>
                <Label className="text-sm font-medium">Type</Label>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="income">Income</SelectItem>
                    <SelectItem value="expense">Expense</SelectItem>
                    <SelectItem value="transfer">Transfer</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Date Filter */}
              <div>
                <Label className="text-sm font-medium">Date</Label>
                <Input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="mt-1"
                />
              </div>

              {/* Search */}
              <div>
                <Label className="text-sm font-medium">Search</Label>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search transactions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Charts Section */}
        {summary && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <BudgetUtilizationChart
              data={summary.budgetBreakdown?.map((budget: any) => ({
                budget: budget.name || 'Unknown',
                budgeted: budget.budgeted || 0,
                spent: budget.spent || 0
              })) || []}
              title="Budget Utilization"
              subtitle="Current month budget vs actual spending"
            />
            <CategoryComparisonChart
              data={summary.categoryBreakdown?.map((cat: any) => ({
                category: cat.category,
                amount: cat.total,
                type: cat.type
              })) || []}
              title="Category Comparison"
              subtitle="Spending by category"
            />
          </div>
        )}

        {/* Transactions List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Transaction History</CardTitle>
            <CardDescription>
              {filteredTransactions.length} transactions found
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredTransactions.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <Calendar className="h-16 w-16 mx-auto" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions found</h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm || categoryFilter || typeFilter || dateFilter
                    ? "Try adjusting your filters or search terms"
                    : "Get started by adding your first transaction"
                  }
                </p>
                {!searchTerm && !categoryFilter && !typeFilter && !dateFilter && (
                  <Button onClick={() => setIsModalOpen(true)} className="bg-green-600 hover:bg-green-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Transaction
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div className={`w-3 h-3 rounded-full ${
                          transaction.type === 'income' ? 'bg-green-500' :
                          transaction.type === 'expense' ? 'bg-red-500' : 'bg-blue-500'
                        }`} />
                        <div>
                          <h4 className="font-medium text-gray-900">{transaction.name}</h4>
                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            {transaction.category && (
                              <span className="bg-gray-100 px-2 py-1 rounded">
                                {transaction.category}
                              </span>
                            )}
                            {transaction.budget_name && (
                              <span className="bg-green-100 text-green-700 px-2 py-1 rounded">
                                {transaction.budget_name}
                              </span>
                            )}
                            {!transaction.budget_name && (
                              <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                                No Budget
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                                              <div className={`text-lg font-semibold ${
                          transaction.type === 'income' ? 'text-green-600' :
                          transaction.type === 'expense' ? 'text-red-600' : 'text-blue-600'
                        }`}>
                          {transaction.type === 'expense' ? '-' : '+'}
                          {formatCurrency(transaction.amount)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(transaction.date).toLocaleDateString()}
                        </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="p-1">
                          <MoreVertical className="h-4 w-4 text-gray-400" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-32">
                        <DropdownMenuItem
                          className="flex items-center space-x-2"
                          onClick={() => handleEditTransaction(transaction)}
                        >
                          <Edit className="h-4 w-4" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="flex items-center space-x-2 text-red-600"
                          onClick={() => handleDeleteTransaction(transaction.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Delete</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Footer />

      {/* Add Transaction Modal */}
      <AddUnifiedTransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleSaveTransaction}
      />

      {/* Edit Transaction Modal */}
      {editingTransaction && (
        <AddUnifiedTransactionModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false)
            setEditingTransaction(null)
          }}
          onSuccess={handleUpdateTransaction}
          transactionToEdit={editingTransaction}
        />
      )}
    </div>
  )
}
