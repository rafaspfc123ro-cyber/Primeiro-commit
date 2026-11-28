export type TransactionType = 'receita' | 'despesa'

export type TransactionCategory = string

export interface CategoryItem {
  id?: string
  label: string
  emoji: string
  defaultType: TransactionType
  defaultBudget: number
  color: string
}

export interface MobileWallet {
  id: string
  walletName: string
  walletType: 'google_pay' | 'apple_pay' | 'nubank' | 'picpay' | 'mercado_pago' | 'outro'
  cardLastDigits: string
  holderName: string
  balance: number
  isConnected: boolean | number
  linkedAt?: string
}

export interface Transaction {
  id: string
  description: string
  amount: number
  type: TransactionType
  category: TransactionCategory
  date: string
}

export interface CategoryBudget {
  category: TransactionCategory
  amount: number
}

export interface CategoryBudgetSummary {
  category: TransactionCategory
  emoji: string
  color: string
  budget: number
  spent: number
  remaining: number
  percentage: number
  isOverBudget: boolean
}

export interface MonthSummary {
  monthKey: string // YYYY-MM
  monthName: string
  monthShort: string
  income: number
  salaryIncome?: number
  investment?: number
  expense: number
  generalExpense?: number
  balance: number
  budget: number
  savingsRate: number
  dailyAverageExpense: number
  maxSingleExpense: {
    description: string
    amount: number
    category: TransactionCategory
  } | null
  categoryBreakdown: {
    category: TransactionCategory
    emoji: string
    color: string
    amount: number
    percentage: number
  }[]
}
