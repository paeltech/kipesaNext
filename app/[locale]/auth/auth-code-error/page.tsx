import Link from "next/link"
import { Button } from "@/components/ui/button"
import { AlertCircle } from "lucide-react"

export default function AuthCodeErrorPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm border p-8 text-center">
        <div className="mb-6">
          <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Authentication Error</h1>
          <p className="text-gray-600">
            There was an error processing your authentication. The link may be invalid or expired.
          </p>
        </div>

        <div className="space-y-4">
          <Button asChild className="w-full bg-kipesa-green hover:bg-green-700 text-white">
            <Link href="/auth/login">Back to Login</Link>
          </Button>

          <Button asChild variant="outline" className="w-full bg-transparent">
            <Link href="/auth/signup">Create New Account</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
