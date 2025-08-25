"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Lock } from "lucide-react"
import { resetPassword } from "@/lib/auth/actions"
import { toast } from "sonner"

export default function ForgotPasswordPage() {
  const [resetMethod, setResetMethod] = useState("email")
  const [email, setEmail] = useState("")
  const [phoneNumber, setPhoneNumber] = useState("+255697311649")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)

    if (resetMethod === "phone") {
      toast.error("Phone number reset is not available yet. Please use email.")
      setIsLoading(false)
      return
    }

    const formData = new FormData()
    formData.append("email", email)

    try {
      const result = await resetPassword(formData)
      if (result?.error) {
        toast.error(result.error)
      } else if (result?.success) {
        toast.success(result.success)
      }
    } catch (error) {
      toast.error("An unexpected error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm border p-8">
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <Lock className="h-8 w-8 text-kipesa-green" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Forgot password</h1>
          <p className="text-gray-600">Reset your password</p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <RadioGroup value={resetMethod} onValueChange={setResetMethod} className="space-y-3">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="email" id="email" />
              <Label htmlFor="email">Email</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="phone" id="phone" />
              <Label htmlFor="phone">Phone Number (Coming Soon)</Label>
            </div>
          </RadioGroup>

          {resetMethod === "email" ? (
            <Input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          ) : (
            <Input
              type="tel"
              placeholder="Phone Number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              disabled
            />
          )}

          <Button
            type="submit"
            className="w-full bg-kipesa-green hover:bg-green-700 text-white"
            disabled={isLoading || resetMethod === "phone"}
          >
            {isLoading ? "Sending..." : "Reset Password"}
          </Button>

          <div className="text-center">
            <Link href="/auth/login" className="text-sm text-kipesa-green hover:underline">
              Return to Sign In
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
