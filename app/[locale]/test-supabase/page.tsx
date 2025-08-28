"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { diagnosticTest } from "@/lib/auth/actions"

export default function TestSupabasePage() {
  const [isRunning, setIsRunning] = useState(false)
  const [result, setResult] = useState<string>("")

  const runDiagnostic = async () => {
    setIsRunning(true)
    setResult("")
    
    try {
      const result = await diagnosticTest()
      setResult(result.success || result.error || "Test completed")
    } catch (error) {
      setResult(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-lg shadow-sm border p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Supabase Diagnostic Test</h1>
          <p className="text-gray-600">Test your Supabase configuration</p>
        </div>

        <div className="space-y-4">
          <Button 
            onClick={runDiagnostic} 
            disabled={isRunning}
            className="w-full"
          >
            {isRunning ? "Running Diagnostic..." : "Run Diagnostic Test"}
          </Button>

          {result && (
            <div className="p-4 bg-gray-100 rounded-md">
              <p className="text-sm">{result}</p>
              <p className="text-xs text-gray-500 mt-2">Check the browser console and server console for detailed results.</p>
            </div>
          )}
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            This will test your Supabase configuration and help identify the signup issue.
          </p>
        </div>
      </div>
    </div>
  )
}
