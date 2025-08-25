import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

export function SearchHero() {
  return (
    <section className="kipesa-green py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="relative">
            <Input
              type="text"
              placeholder="Can we help you with your search?"
              className="w-full pl-4 pr-12 py-4 text-gray-600 bg-white border-0 rounded-full shadow-sm focus:ring-2 focus:ring-white focus:ring-opacity-50"
            />
            <button className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2.5 kipesa-green rounded-full hover:bg-opacity-90 transition-colors">
              <Search className="h-4 w-4 text-white" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default SearchHero
