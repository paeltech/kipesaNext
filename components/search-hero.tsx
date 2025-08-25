import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export function SearchHero() {
  return (
    <section className="bg-primary py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">
          <div className="relative">
            <Input
              type="text"
              placeholder="Can we help you with your search?"
              className="w-full pl-6 pr-14 py-4 text-foreground bg-background border-0 rounded-full shadow-lg focus:ring-2 focus:ring-primary-foreground/20 focus:ring-offset-2 focus:ring-offset-primary placeholder:text-muted-foreground"
            />
            <Button
              size="icon"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 h-10 w-10 bg-primary hover:bg-primary/90 rounded-full shadow-sm"
            >
              <Search className="h-4 w-4 text-primary-foreground" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default SearchHero
