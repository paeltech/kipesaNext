import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Plus, ChevronLeft } from "lucide-react"
import Link from "next/link"

export default function EmptySpendPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Link href="/budget-center">
              <Button variant="outline" className="text-green-600 border-green-600 hover:bg-green-50 bg-transparent">
                <ChevronLeft className="h-4 w-4 mr-2" />
                View Budget
              </Button>
            </Link>
            <div className="flex bg-gray-100 rounded-lg p-1">
              <Link href="/budget-center/expected-income">
                <Button variant="ghost" className="px-6 py-2">
                  Expected Income
                </Button>
              </Link>
              <Button className="bg-green-600 text-white px-6 py-2 rounded-md">Expected Spend</Button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-24 h-24 mb-6">
            <svg viewBox="0 0 100 100" className="w-full h-full text-green-600">
              <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5,5" />
              <path d="M35 45 L50 35 L65 45 M50 35 L50 65" fill="none" stroke="currentColor" strokeWidth="2" />
              <circle cx="50" cy="70" r="3" fill="currentColor" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No expected spend</h3>
          <Button className="bg-green-600 hover:bg-green-700 text-white rounded-full w-12 h-12 p-0 mt-4">
            <Plus className="h-6 w-6" />
          </Button>
        </div>
      </main>

      <Footer />
    </div>
  )
}
