"use client"

import Header from "@/components/header"
import SearchHero from "@/components/search-hero"
import Footer from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Mail, CheckCircle, ArrowLeft } from "lucide-react"
import Link from "next/link"

// Force dynamic rendering
export const dynamic = 'force-dynamic'

export default function EmailSentPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm border p-8">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="h-8 w-8 text-kipesa-green" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Email sent</h1>
          <p className="text-gray-600">Sent!</p>
          <p className="text-sm text-gray-500 mt-2">
            Please check your inbox, we&apos;ve sent you a link to reset your password
          </p>
        </div>

        <Link href="/auth/login">
          <Button className="w-full bg-kipesa-green hover:bg-green-700 text-white">Back to Login</Button>
        </Link>
      </div>
    </div>
  )
}
