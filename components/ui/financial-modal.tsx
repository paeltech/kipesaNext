import React from 'react'
import { X, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FinancialModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  loading?: boolean
  className?: string
  showCloseButton?: boolean
  closeOnOverlayClick?: boolean
}

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-2xl'
}

export function FinancialModal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  size = 'md',
  loading = false,
  className,
  showCloseButton = true,
  closeOnOverlayClick = true
}: FinancialModalProps) {
  if (!isOpen) return null

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-[9999] flex items-center justify-center p-4 pointer-events-auto"
      onClick={handleOverlayClick}
    >
      <div className={cn(
        'bg-white rounded-lg w-full max-h-[90vh] overflow-y-auto relative z-[10000] shadow-xl',
        sizeClasses[size],
        className
      )}>
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h2 className="text-xl font-semibold">{title}</h2>
              {subtitle && (
                <p className="text-green-100 mt-1 text-sm">{subtitle}</p>
              )}
            </div>
            {showCloseButton && (
              <button 
                onClick={onClose} 
                className="text-white hover:text-green-100 transition-colors p-1 rounded-full hover:bg-white hover:bg-opacity-20"
                disabled={loading}
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
        </div>

        {/* Loading Overlay */}
        {loading && (
          <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-10 rounded-lg">
            <div className="flex items-center gap-3 text-green-600">
              <Loader2 className="h-6 w-6 animate-spin" />
              <span className="font-medium">Processing...</span>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  )
}

// Specialized modal components for different financial operations
interface TransactionModalProps {
  isOpen: boolean
  onClose: () => void
  isEditMode?: boolean
  children: React.ReactNode
  loading?: boolean
}

export function TransactionModal({ 
  isOpen, 
  onClose, 
  isEditMode = false, 
  children, 
  loading 
}: TransactionModalProps) {
  return (
    <FinancialModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? "Edit Transaction" : "Add Transaction"}
      subtitle={isEditMode ? "Update transaction details" : "Record a new financial transaction"}
      size="lg"
      loading={loading}
    >
      {children}
    </FinancialModal>
  )
}

interface BudgetModalProps {
  isOpen: boolean
  onClose: () => void
  isEditMode?: boolean
  children: React.ReactNode
  loading?: boolean
}

export function BudgetModal({ 
  isOpen, 
  onClose, 
  isEditMode = false, 
  children, 
  loading 
}: BudgetModalProps) {
  return (
    <FinancialModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? "Edit Budget" : "Create Budget"}
      subtitle={isEditMode ? "Update budget allocation" : "Set monthly budget limits"}
      size="md"
      loading={loading}
    >
      {children}
    </FinancialModal>
  )
}

interface AccountModalProps {
  isOpen: boolean
  onClose: () => void
  isEditMode?: boolean
  children: React.ReactNode
  loading?: boolean
}

export function AccountModal({ 
  isOpen, 
  onClose, 
  isEditMode = false, 
  children, 
  loading 
}: AccountModalProps) {
  return (
    <FinancialModal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditMode ? "Edit Account" : "Add Account"}
      subtitle={isEditMode ? "Update account details" : "Add a new financial account"}
      size="md"
      loading={loading}
    >
      {children}
    </FinancialModal>
  )
}

// Modal form components
interface ModalFormSectionProps {
  title: string
  children: React.ReactNode
  className?: string
}

export function ModalFormSection({ title, children, className }: ModalFormSectionProps) {
  return (
    <div className={cn('space-y-4', className)}>
      <h3 className="text-lg font-medium text-gray-900 border-b border-gray-200 pb-2">
        {title}
      </h3>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  )
}

interface ModalFormRowProps {
  children: React.ReactNode
  className?: string
}

export function ModalFormRow({ children, className }: ModalFormRowProps) {
  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-2 gap-4', className)}>
      {children}
    </div>
  )
}

interface ModalActionsProps {
  onCancel: () => void
  onSave: () => void
  saveText?: string
  cancelText?: string
  loading?: boolean
  disabled?: boolean
  className?: string
}

export function ModalActions({ 
  onCancel, 
  onSave, 
  saveText = "Save", 
  cancelText = "Cancel",
  loading = false,
  disabled = false,
  className 
}: ModalActionsProps) {
  return (
    <div className={cn('flex space-x-3 pt-6 border-t border-gray-200', className)}>
      <button
        type="button"
        onClick={onCancel}
        className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
        disabled={loading || disabled}
      >
        {cancelText}
      </button>
      <button
        type="button"
        onClick={onSave}
        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
        disabled={loading || disabled}
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Saving...
          </>
        ) : (
          saveText
        )}
      </button>
    </div>
  )
}

// Form field components
interface FormFieldProps {
  label: string
  children: React.ReactNode
  required?: boolean
  error?: string
  className?: string
}

export function FormField({ label, children, required = false, error, className }: FormFieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <label className="block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}

interface FormFieldGroupProps {
  title: string
  children: React.ReactNode
  className?: string
}

export function FormFieldGroup({ title, children, className }: FormFieldGroupProps) {
  return (
    <div className={cn('space-y-4 p-4 bg-gray-50 rounded-lg', className)}>
      <h4 className="text-sm font-medium text-gray-700 uppercase tracking-wide">
        {title}
      </h4>
      <div className="space-y-4">
        {children}
      </div>
    </div>
  )
}
