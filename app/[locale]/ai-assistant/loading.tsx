import { Skeleton } from '@/components/ui/skeleton'
import Header from '@/components/header'
import { SearchHero } from '@/components/search-hero'
import { Footer } from '@/components/footer'

export default function Loading() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <SearchHero />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-6 w-96" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chat Interface Skeleton */}
          <div className="lg:col-span-2">
            <div className="flex flex-col h-[600px] bg-white rounded-lg shadow-lg">
              {/* Header Skeleton */}
              <div className="p-6 border-b">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div>
                    <Skeleton className="h-6 w-48 mb-2" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </div>
              </div>

              {/* Messages Skeleton */}
              <div className="flex-1 p-4 space-y-4">
                <div className="flex gap-3 justify-start">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-16 w-3/4 rounded-lg" />
                </div>
                <div className="flex gap-3 justify-end">
                  <Skeleton className="h-12 w-1/2 rounded-lg" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
                <div className="flex gap-3 justify-start">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-20 w-2/3 rounded-lg" />
                </div>
              </div>

              {/* Input Skeleton */}
              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <Skeleton className="h-10 flex-1" />
                  <Skeleton className="h-10 w-10" />
                </div>
                <Skeleton className="h-4 w-64 mt-2" />
              </div>
            </div>
          </div>

          {/* Sidebar Skeleton */}
          <div className="space-y-6">
            {/* Features Skeleton */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <Skeleton className="h-6 w-48 mb-2" />
              <Skeleton className="h-4 w-32 mb-4" />
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Skeleton className="h-10 w-10 rounded-lg" />
                    <div className="flex-1">
                      <Skeleton className="h-4 w-24 mb-1" />
                      <Skeleton className="h-3 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Example Questions Skeleton */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <Skeleton className="h-6 w-32 mb-2" />
              <Skeleton className="h-4 w-24 mb-4" />
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            </div>

            {/* Quick Stats Skeleton */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <Skeleton className="h-6 w-24 mb-4" />
              <div className="grid grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="text-center">
                    <Skeleton className="h-8 w-12 mx-auto mb-1" />
                    <Skeleton className="h-3 w-16 mx-auto" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  )
}
