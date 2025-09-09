'use client'

import { useState, useRef, useEffect, forwardRef, useImperativeHandle } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Send, Bot, User, Calculator, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useTranslations } from 'next-intl'
import CalculatorPopup from './calculator-popup'

interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
  relevantCalculator?: string
}

interface UserContext {
  hasProfile: boolean
  accountCount: number
  transactionCount: number
}

export interface AIFinancialAssistantRef {
  setInputValue: (value: string) => void
  sendMessage: () => void
}

const AIFinancialAssistant = forwardRef<AIFinancialAssistantRef>((props, ref) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [userContext, setUserContext] = useState<UserContext | null>(null)
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false)
  const [selectedCalculator, setSelectedCalculator] = useState<string>('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const t = useTranslations('aiAssistant')

  useImperativeHandle(ref, () => ({
    setInputValue: (value: string) => {
      setInput(value)
    },
    sendMessage: () => {
      sendMessage()
    }
  }))

  useEffect(() => {
    // Get current user
    const getUser = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }
    getUser()

    // Add welcome message
    setMessages([{
      id: '1',
      content: 'Hello! I\'m Kipesa, your AI Financial Assistant, specialized in Tanzanian financial context. I can help you with budgeting, investments, loans, insurance, taxes, and more. What would you like to know?',
      role: 'assistant',
      timestamp: new Date()
    }])
  }, [])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input.trim(),
      role: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: input.trim(),
          userId: user?.id
        }),
      })

      const data = await response.json()

      if (response.ok) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          content: data.response,
          role: 'assistant',
          timestamp: new Date(),
          relevantCalculator: data.relevantCalculator
        }

        setMessages(prev => [...prev, assistantMessage])
        setUserContext(data.userContext)
      } else {
        throw new Error(data.error || 'Failed to get response')
      }
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        role: 'assistant',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    })
  }

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-lg shadow-lg">
      {/* Header */}
      <CardHeader className="pb-4 pt-4 border-b">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10">
            <Bot className="h-6 w-6 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Kipesa Financial Assistant</CardTitle>
            <p className="text-sm text-muted-foreground">Specialized in Tanzanian financial context
              {userContext && (
                <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                  Personalized
                </span>
              )}
            </p>
          </div>
        </div>
      </CardHeader>

      {/* Messages */}
      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'assistant' && (
              <div className="p-2 rounded-full bg-primary/10 flex-shrink-0">
                <Bot className="h-4 w-4 text-primary" />
              </div>
            )}
            
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted'
              }`}
            >
              <div className="whitespace-pre-wrap text-sm">
                {message.content}
              </div>
              
              {/* Show calculator button if relevantCalculator is set OR if response mentions calculator */}
              {(message.relevantCalculator && message.relevantCalculator !== '') || 
               (message.content.toLowerCase().includes('calculator') && message.role === 'assistant') ? (
                <div className="mt-3 pt-3 border-t border-border/50">
                  <button
                    onClick={() => {
                      // Use detected calculator or try to detect from response
                      const calculatorType = message.relevantCalculator || 
                        (message.content.toLowerCase().includes('personal loan') ? 'personal-loan' :
                         message.content.toLowerCase().includes('compound interest') ? 'compound-interest' :
                         message.content.toLowerCase().includes('emergency fund') ? 'emergency-fund' :
                         message.content.toLowerCase().includes('goal') ? 'goal-savings' :
                         message.content.toLowerCase().includes('insurance') ? 'life-insurance' :
                         message.content.toLowerCase().includes('tax') ? 'income-tax' :
                         message.content.toLowerCase().includes('mortgage') ? 'mortgage' :
                         message.content.toLowerCase().includes('retirement') ? 'retirement' :
                         message.content.toLowerCase().includes('sip') ? 'sip-calculator' : 'personal-loan')
                      
                      setSelectedCalculator(calculatorType)
                      setIsCalculatorOpen(true)
                    }}
                    className="inline-flex items-center gap-2 text-xs text-primary hover:text-primary/80 transition-colors"
                  >
                    <Calculator className="h-3 w-3" />
                    Use Calculator
                  </button>
                </div>
              ) : null}
              
              <div className={`text-xs mt-1 ${
                message.role === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'
              }`}>
                {formatTime(message.timestamp)}
              </div>
            </div>

            {message.role === 'user' && (
              <div className="p-2 rounded-full bg-primary flex-shrink-0">
                <User className="h-4 w-4 text-primary-foreground" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="p-2 rounded-full bg-primary/10 flex-shrink-0">
              <Bot className="h-4 w-4 text-primary" />
            </div>
            <div className="bg-muted rounded-lg px-4 py-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Thinking...
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </CardContent>

      {/* Input */}
      <div className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about Tanzanian finance..."
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            size="sm"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="mt-2 text-xs text-muted-foreground">
          Try asking: "How can I start investing in Tanzania?" or "What's the best way to save for a house?"
        </div>
      </div>

      {/* Calculator Popup */}
      <CalculatorPopup
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
        calculatorType={selectedCalculator}
      />
    </div>
  )
})

AIFinancialAssistant.displayName = 'AIFinancialAssistant'

export default AIFinancialAssistant
