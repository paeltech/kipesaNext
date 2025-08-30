import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Mail } from "lucide-react"

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm border p-8 text-center">
        <div className="mb-6">
          <div className="mx-auto w-16 h-16 bg-kipesa-green/10 rounded-full flex items-center justify-center mb-4">
            <Mail className="h-8 w-8 text-kipesa-green" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Check your email</h1>
          <p className="text-gray-600">
            We&apos;ve sent a verification link to your email address. Please click the link to verify your account.
          </p>
        </div>

        <div className="space-y-4">
          <Button asChild className="w-full bg-kipesa-green hover:bg-green-700 text-white">
            <Link href="/auth/login">Back to Login</Link>
          </Button>

          <p className="text-sm text-gray-600">
            Didn&apos;t receive the email? Check your spam folder or{" "}
            <button className="text-kipesa-green hover:underline">resend verification email</button>
          </p>
        </div>
      </div>
    </div>
  )
}
