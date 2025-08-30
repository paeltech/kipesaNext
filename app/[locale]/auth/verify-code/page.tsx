"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { MessageSquare } from "lucide-react"

export default function VerifyCodePage() {
  const [code, setCode] = useState("")

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm border p-8">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <MessageSquare className="h-8 w-8 text-kipesa-green" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Enter verification code</h1>
          <p className="text-gray-600 text-sm">Please check SMS we&apos;ve sent you a OTP to reset your password</p>
        </div>

        <form className="space-y-6">
          <Input
            type="text"
            placeholder="Enter verification code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="text-center text-lg tracking-widest"
          />

          <Button className="w-full bg-kipesa-green hover:bg-green-700 text-white">Verify</Button>
        </form>
      </div>
    </div>
  )
}
