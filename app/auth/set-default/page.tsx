"use client"
import { Button } from "@/components/ui/button"
import { Home } from "lucide-react"

export default function SetDefaultPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm border p-8">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <Home className="h-8 w-8 text-kipesa-green" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Set default page</h1>
          <p className="text-gray-600 text-sm">Would you like to set financial site style as your default page</p>
        </div>

        <div className="space-y-4">
          <Button className="w-full bg-kipesa-green hover:bg-green-700 text-white">Yes</Button>
          <Button variant="outline" className="w-full bg-transparent">
            No
          </Button>
        </div>
      </div>
    </div>
  )
}
