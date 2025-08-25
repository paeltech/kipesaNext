import Header from "@/components/header"
import { SearchHero } from "@/components/search-hero"
import { Footer } from "@/components/footer"
import MetricCard from "@/components/metric-card"
import { SpendingChart } from "@/components/spending-chart"
import BudgetVsSpendChart from "@/components/budget-vs-spend-chart"
import StandardBudgetChart from "@/components/standard-budget-chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Plus, Building2, CreditCard, Wallet, PiggyBank } from "lucide-react"

export default function BudgetCenter() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />

      <main className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Budget Centre</h1>
            <p className="text-gray-600">Manage your finances</p>
          </div>
          <Button className="bg-kipesa-green hover:bg-kipesa-green/90 text-white rounded-full w-12 h-12 p-0 mt-4 md:mt-0 self-end md:self-auto">
            <Plus className="h-6 w-6" />
          </Button>
        </div>

        {/* Month Selector */}
        <div className="mb-8">
          <Select defaultValue="september-2023">
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="september-2023">September 2023</SelectItem>
              <SelectItem value="august-2023">August 2023</SelectItem>
              <SelectItem value="july-2023">July 2023</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Metrics and Illustration Section */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
            <MetricCard
              title="Expected Income"
              value="TZS 1,474,700"
              subtitle="EDIT"
              icon={<Building2 className="h-6 w-6" />}
              bgColor="bg-blue-100"
              iconColor="text-blue-600"
            />
            <MetricCard
              title="Budgeted Expense"
              value="TZS 1,140,000"
              subtitle="EDIT"
              icon={<Wallet className="h-6 w-6" />}
              bgColor="bg-green-100"
              iconColor="text-green-600"
            />
            <MetricCard
              title="Actual Expense"
              value="TZS 900,000"
              subtitle=""
              icon={<CreditCard className="h-6 w-6" />}
              bgColor="bg-orange-100"
              iconColor="text-orange-600"
            />
          </div>
          <div className="flex flex-col gap-6">
            <MetricCard
              title="Budgeted Reserves"
              value="TZS 334,700"
              subtitle=""
              icon={<PiggyBank className="h-6 w-6" />}
              bgColor="bg-purple-100"
              iconColor="text-purple-600"
            />
        
          </div>
        </div>

        {/* Budget vs Spend Chart */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <BudgetVsSpendChart />
        </div>

        {/* Bottom Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <SpendingChart />
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <StandardBudgetChart />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
