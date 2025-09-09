'use client'

import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { X, Calculator } from 'lucide-react'
import { useTranslations } from 'next-intl'

// Import all calculator components
import CompoundInterestCalculator from './calculators/compound-interest-calculator'
import SIPCalculator from './calculators/sip-calculator'
import EmergencyFundCalculator from './calculators/emergency-fund-calculator'
import GoalSavingsCalculator from './calculators/goal-savings-calculator'
import LifeInsuranceCalculator from './calculators/life-insurance-calculator'
import IncomeTaxCalculator from './calculators/income-tax-calculator'
import MortgageCalculator from './calculators/mortgage-calculator'
import PersonalLoanCalculator from './calculators/personal-loan-calculator'
import RetirementCalculator from './calculators/retirement-calculator'

interface CalculatorPopupProps {
  isOpen: boolean
  onClose: () => void
  calculatorType: string
}

const calculatorComponents = {
  'compound-interest': CompoundInterestCalculator,
  'sip-calculator': SIPCalculator,
  'emergency-fund': EmergencyFundCalculator,
  'goal-savings': GoalSavingsCalculator,
  'life-insurance': LifeInsuranceCalculator,
  'income-tax': IncomeTaxCalculator,
  'mortgage': MortgageCalculator,
  'personal-loan': PersonalLoanCalculator,
  'retirement': RetirementCalculator,
}

const calculatorTitles = {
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

export default function CalculatorPopup({ isOpen, onClose, calculatorType }: CalculatorPopupProps) {
  const t = useTranslations('tools.common')
  const [CalculatorComponent, setCalculatorComponent] = useState<React.ComponentType | null>(null)

  useEffect(() => {
    if (calculatorType && calculatorComponents[calculatorType as keyof typeof calculatorComponents]) {
      setCalculatorComponent(() => calculatorComponents[calculatorType as keyof typeof calculatorComponents])
    } else {
      setCalculatorComponent(null)
    }
  }, [calculatorType])

  const getCalculatorTitle = () => {
    return calculatorTitles[calculatorType as keyof typeof calculatorTitles] || 'Calculator'
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            <DialogTitle className="text-xl">{getCalculatorTitle()}</DialogTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </DialogHeader>
        
        <div className="mt-4">
          {CalculatorComponent ? (
            <CalculatorComponent />
          ) : (
            <div className="text-center py-8">
              <Calculator className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">Calculator not found</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
