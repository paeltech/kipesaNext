import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'

const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null

// Tanzanian financial context data
const TANZANIAN_FINANCIAL_CONTEXT = {
  currency: 'TZS (Tanzanian Shilling)',
  banking: {
    majorBanks: ['CRDB Bank', 'NMB Bank', 'Equity Bank', 'Absa Bank', 'NCBA Bank', 'DTB Bank', 'Ecobank'],
    mobileMoney: ['M-Pesa', 'Tigo Pesa', 'Airtel Money', 'HaloPesa'],
    interestRates: {
      savings: '2-8% annually',
      fixedDeposits: '8-15% annually',
      personalLoans: '15-25% annually',
      mortgages: '12-20% annually'
    }
  },
  regulations: {
    centralBank: 'Bank of Tanzania (BOT)',
    insuranceRegulator: 'Tanzania Insurance Regulatory Authority (TIRA)',
    capitalMarkets: 'Dar es Salaam Stock Exchange (DSE)',
    taxAuthority: 'Tanzania Revenue Authority (TRA)'
  },
  economicFactors: {
    inflation: '3-6% annually',
    gdpGrowth: '4-6% annually',
    unemployment: '2-3%',
    minimumWage: 'TZS 400,000 per month (2024)'
  },
  financialProducts: {
    savings: ['Fixed Deposits', 'Savings Accounts', 'Money Market Funds'],
    investments: ['Government Bonds', 'Corporate Bonds', 'Equity Funds', 'REITs'],
    insurance: ['Life Insurance', 'Health Insurance', 'Motor Insurance', 'Property Insurance'],
    loans: ['Personal Loans', 'Home Loans', 'Business Loans', 'Education Loans']
  }
}

async function getUserProfile(userId: string) {
  try {
    const supabase = await createClient()
    
    // Get user profile data
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single()

    if (profileError) {
      console.error('Error fetching user profile:', profileError)
      return null
    }

    // Get financial accounts for context
    const { data: accounts, error: accountsError } = await supabase
      .from('financial_accounts')
      .select('*')
      .eq('user_id', userId)

    if (accountsError) {
      console.error('Error fetching accounts:', accountsError)
    }

    // Get recent transactions for spending patterns
    const { data: transactions, error: transactionsError } = await supabase
      .from('unified_transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(10)

    if (transactionsError) {
      console.error('Error fetching transactions:', transactionsError)
    }

    return {
      profile,
      accounts: accounts || [],
      recentTransactions: transactions || []
    }
  } catch (error) {
    console.error('Error in getUserProfile:', error)
    return null
  }
}

function getRelevantCalculator(query: string): string {
  const queryLower = query.toLowerCase()
  
  // Personal loan - check first as it's most common
  if (queryLower.includes('personal loan') || queryLower.includes('personal borrowing') ||
      queryLower.includes('loan') || queryLower.includes('borrowing') ||
      queryLower.includes('credit') || queryLower.includes('debt') ||
      queryLower.includes('loan calculation') || queryLower.includes('loan payment') ||
      queryLower.includes('get loan') || queryLower.includes('apply for loan') ||
      queryLower.includes('loan amount') || queryLower.includes('loan interest')) {
    return 'personal-loan'
  }
  
  // Investment and savings related
  if (queryLower.includes('compound interest') || queryLower.includes('compound') || 
      queryLower.includes('investment growth') || queryLower.includes('investing money') ||
      queryLower.includes('grow money') || queryLower.includes('investment returns') ||
      queryLower.includes('invest') || queryLower.includes('investment') ||
      queryLower.includes('savings') || queryLower.includes('save money')) {
    return 'compound-interest'
  }
  
  // SIP and systematic investment
  if (queryLower.includes('sip') || queryLower.includes('monthly investment') || 
      queryLower.includes('systematic') || queryLower.includes('monthly saving') ||
      queryLower.includes('regular investment') || queryLower.includes('monthly investing') ||
      queryLower.includes('monthly deposit') || queryLower.includes('recurring investment')) {
    return 'sip-calculator'
  }
  
  // Emergency fund
  if (queryLower.includes('emergency fund') || queryLower.includes('emergency') || 
      queryLower.includes('crisis fund') || queryLower.includes('rainy day') ||
      queryLower.includes('emergency savings') || queryLower.includes('unexpected expenses') ||
      queryLower.includes('emergency money') || queryLower.includes('crisis money')) {
    return 'emergency-fund'
  }
  
  // Goal savings
  if (queryLower.includes('goal') || queryLower.includes('target') || 
      queryLower.includes('saving for') || queryLower.includes('save for') ||
      queryLower.includes('financial goal') || queryLower.includes('achieve goal') ||
      queryLower.includes('reach target') || queryLower.includes('goal planning') ||
      queryLower.includes('save up') || queryLower.includes('savings goal')) {
    return 'goal-savings'
  }
  
  // Life insurance
  if (queryLower.includes('life insurance') || queryLower.includes('insurance') || 
      queryLower.includes('coverage') || queryLower.includes('life cover') ||
      queryLower.includes('insurance need') || queryLower.includes('protection') ||
      queryLower.includes('life policy') || queryLower.includes('insurance policy')) {
    return 'life-insurance'
  }
  
  // Income tax
  if (queryLower.includes('income tax') || queryLower.includes('tax') || 
      queryLower.includes('taxable') || queryLower.includes('tax calculation') ||
      queryLower.includes('tax bracket') || queryLower.includes('tax planning') ||
      queryLower.includes('taxes') || queryLower.includes('taxable income')) {
    return 'income-tax'
  }
  
  // Mortgage
  if (queryLower.includes('mortgage') || queryLower.includes('home loan') || 
      queryLower.includes('house loan') || queryLower.includes('property loan') ||
      queryLower.includes('home purchase') || queryLower.includes('buy house') ||
      queryLower.includes('property financing') || queryLower.includes('home financing') ||
      queryLower.includes('house purchase') || queryLower.includes('property purchase')) {
    return 'mortgage'
  }
  
  // Retirement
  if (queryLower.includes('retirement') || queryLower.includes('pension') || 
      queryLower.includes('old age') || queryLower.includes('retirement planning') ||
      queryLower.includes('retirement fund') || queryLower.includes('pension planning') ||
      queryLower.includes('retire') || queryLower.includes('retirement savings') ||
      queryLower.includes('pension fund') || queryLower.includes('retirement money')) {
    return 'retirement'
  }
  
  return '' // No specific calculator
}

export async function POST(request: NextRequest) {
  try {
    const { message, userId } = await request.json()

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    if (!openai) {
      return NextResponse.json({ 
        error: 'AI Assistant is not available. Please contact support.' 
      }, { status: 503 })
    }

    // Get user profile if user is signed in
    let userContext = null
    if (userId) {
      userContext = await getUserProfile(userId)
    }

    // Prepare context for OpenAI
    const systemPrompt = `You are an AI-powered financial literacy assistant specializing in the Tanzanian financial context. Your role is to provide helpful, accurate, and contextually relevant information to users seeking financial advice or information.

IMPORTANT SYSTEM CAPABILITIES:
- You have access to built-in financial calculators and tools that users can access directly through this interface
- When you suggest a calculator, a clickable "Use Calculator" button will automatically appear in the chat
- Users can click this button to open the relevant calculator in a popup window
- You should ALWAYS suggest relevant calculators when appropriate - this is a core feature of this system
- DO NOT say you cannot provide clickable links or buttons - this system provides them automatically

TANZANIAN FINANCIAL CONTEXT:
${JSON.stringify(TANZANIAN_FINANCIAL_CONTEXT, null, 2)}

${userContext ? `USER PROFILE CONTEXT:
- Age: ${userContext.profile?.age || 'Not specified'}
- Income Level: ${userContext.profile?.income_level || 'Not specified'}
- Financial Goals: ${userContext.profile?.financial_goals || 'Not specified'}
- Number of Accounts: ${userContext.accounts?.length || 0}
- Recent Transaction Activity: ${userContext.recentTransactions?.length || 0} transactions

` : 'USER IS NOT SIGNED IN - Provide general advice suitable for all users.'}

INSTRUCTIONS:
1. Focus on the Tanzanian financial context, including relevant products, regulations, and economic factors.
2. ${userContext ? 'Tailor your answer to the user\'s profile, considering their age, income level, financial goals, etc.' : 'Provide general advice that would be helpful for most Tanzanian users.'}
3. Use simple language that is easy for the user to understand, avoiding jargon unless necessary (in which case, explain the terms).
4. Provide a clear, concise answer to the user's query.
5. Include a practical example that illustrates the concept or advice you're explaining.
6. ALWAYS suggest a relevant calculator from our built-in tools when appropriate.

RESPONSE FORMAT:
- Your main response here, addressing the user's query
- Provide a relevant example
- ALWAYS end with: "For further exploration, you can use this calculator: [Calculator Name]"

CALCULATOR SUGGESTION RULES (CRITICAL):
- You MUST suggest a specific calculator from our tools when relevant
- DO NOT say you cannot provide clickable links or buttons - this system provides them automatically
- DO NOT suggest generic "online calculators" or "bank websites"
- DO NOT suggest external tools or websites
- ONLY suggest our built-in calculators: Compound Interest Calculator, SIP Calculator, Emergency Fund Calculator, Goal Savings Calculator, Life Insurance Calculator, Income Tax Calculator, Mortgage Calculator, Personal Loan Calculator, or Retirement Calculator
- The system will automatically convert your calculator suggestion into a clickable button

IMPORTANT FORMATTING RULES:
- Do NOT use markdown formatting (**, *, #, etc.)
- Use plain text only
- Use simple bullet points with dashes (-) instead of asterisks
- Do not use bold, italic, or other markdown styling
- Keep the response clean and readable

Remember to maintain a friendly, helpful tone throughout your response. If you're unsure about any aspect of the query or don't have sufficient information to provide an accurate answer, it's okay to say so and suggest where the user might find more information.

Do not include any of your thought process or the original query in your output.`

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: systemPrompt
        },
        {
          role: "user",
          content: message
        }
      ],
      max_tokens: 1000,
      temperature: 0.7,
    })

    let aiResponse = completion.choices[0]?.message?.content || 'I apologize, but I was unable to generate a response. Please try again.'

    // Clean up markdown formatting and fix AI limitations
    aiResponse = aiResponse
      .replace(/\*\*(.*?)\*\*/g, '$1') // Remove bold markdown
      .replace(/\*(.*?)\*/g, '$1') // Remove italic markdown
      .replace(/#{1,6}\s*/g, '') // Remove headers
      .replace(/`(.*?)`/g, '$1') // Remove code markdown
      .replace(/\[(.*?)\]\(.*?\)/g, '$1') // Remove link markdown, keep text
      .replace(/\n\*\s/g, '\n- ') // Convert asterisk bullets to dashes
      .replace(/\n\d+\.\s/g, '\n- ') // Convert numbered lists to dashes
      .replace(/online financial calculators/g, 'our financial calculators') // Replace generic references
      .replace(/websites of major banks.*?tools/g, 'our built-in calculators') // Replace bank website references
      .replace(/external.*?calculators/g, 'our calculators') // Replace external calculator references
      .replace(/I'm unable to provide clickable links or buttons/g, 'I can suggest our built-in calculators which will appear as clickable buttons') // Fix AI limitations
      .replace(/as an AI text-based interface, I'm unable to provide/g, 'I can provide') // Fix AI limitations
      .replace(/I apologize for any confusion.*?buttons\./g, 'I can suggest our built-in calculators which will appear as clickable buttons.') // Fix AI limitations

    // Get relevant calculator
    const relevantCalculator = getRelevantCalculator(message)
    
    // If a relevant calculator is found, ensure the calculator suggestion is properly formatted
    if (relevantCalculator && relevantCalculator !== '') {
      const calculatorNames = {
        'compound-interest': 'Compound Interest Calculator',
        'sip-calculator': 'SIP Calculator',
        'emergency-fund': 'Emergency Fund Calculator',
        'goal-savings': 'Goal Savings Calculator',
        'life-insurance': 'Life Insurance Calculator',
        'income-tax': 'Income Tax Calculator',
        'mortgage': 'Mortgage Calculator',
        'personal-loan': 'Personal Loan Calculator',
        'retirement': 'Retirement Calculator',
      }
      
      const calculatorName = calculatorNames[relevantCalculator as keyof typeof calculatorNames] || 'Calculator'
      
      // Check if the response already contains a calculator suggestion
      if (!aiResponse.includes('For further exploration, you can use this calculator:')) {
        aiResponse += `\n\nFor further exploration, you can use this calculator: ${calculatorName}`
      } else {
        // Replace any existing generic calculator suggestions with our specific one
        aiResponse = aiResponse.replace(
          /For further exploration, you can use.*?calculator.*?$/gm,
          `For further exploration, you can use this calculator: ${calculatorName}`
        )
      }
    }

    return NextResponse.json({
      response: aiResponse,
      relevantCalculator,
      userContext: userContext ? {
        hasProfile: !!userContext.profile,
        accountCount: userContext.accounts?.length || 0,
        transactionCount: userContext.recentTransactions?.length || 0
      } : null
    })

  } catch (error) {
    console.error('Error in AI assistant:', error)
    return NextResponse.json(
      { error: 'Failed to process your request. Please try again.' },
      { status: 500 }
    )
  }
}
