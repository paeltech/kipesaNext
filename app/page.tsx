import Header from "@/components/header"
import { SearchHero } from "@/components/search-hero"
import { CurrencyTicker } from "@/components/currency-ticker"
import MetricCard from "@/components/metric-card"
import { SpendingChart } from "@/components/spending-chart"
import { PaymentCalendar } from "@/components/payment-calendar"
import { Footer } from "@/components/footer"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2, FileText, Calendar, PieChart } from "lucide-react"

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <SearchHero />
      <CurrencyTicker />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Welcome <span className="text-primary">Hamisi William</span>,
            </h1>
            <p className="text-muted-foreground mt-1">Here's your financial overview for today</p>
          </div>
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

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Financial account"
            value="TZS 3,105,000"
            subtitle="Total available balance"
            icon={<Building2 className="h-6 w-6 text-white" />}
            iconBg="bg-chart-2"
            href="/financial-account"
          />
          <MetricCard
            title="Bill center"
            value="6"
            subtitle="Total bills"
            icon={<FileText className="h-6 w-6 text-white" />}
            iconBg="bg-chart-3"
            href="/bill-centre"
          />
          <MetricCard
            title="Calendar"
            value="3"
            subtitle="Total overdue bills"
            icon={<Calendar className="h-6 w-6 text-white" />}
            iconBg="bg-chart-4"
            href="/calendar"
          />
          <MetricCard
            title="Budget center"
            value="TZS 240,000"
            subtitle="Budgeted available balance"
            subValue="TZS 530,000"
            icon={<PieChart className="h-6 w-6 text-white" />}
            iconBg="bg-chart-5"
            href="/budget-center"
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <SpendingChart />
          <PaymentCalendar />
        </div>
      </main>

      <Footer />
    </div>
  )
}
