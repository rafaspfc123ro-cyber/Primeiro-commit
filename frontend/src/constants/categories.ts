import type { TransactionCategory, TransactionType } from '../types/transaction'

export interface CategoryInfo {
  label: TransactionCategory
  emoji: string
  defaultType: TransactionType
  defaultBudget: number
  color: string
}

export const CATEGORIES: CategoryInfo[] = [
  { label: 'Salário', emoji: '💼', defaultType: 'receita', defaultBudget: 0, color: '#10b981' },
  { label: 'Investimentos', emoji: '📈', defaultType: 'receita', defaultBudget: 0, color: '#38bdf8' },
  { label: 'Moradia', emoji: '🏠', defaultType: 'despesa', defaultBudget: 2000, color: '#6366f1' },
  { label: 'Alimentação', emoji: '🍔', defaultType: 'despesa', defaultBudget: 1200, color: '#f59e0b' },
  { label: 'Transporte', emoji: '🚗', defaultType: 'despesa', defaultBudget: 500, color: '#ec4899' },
  { label: 'Lazer', emoji: '🎮', defaultType: 'despesa', defaultBudget: 400, color: '#8b5cf6' },
  { label: 'Saúde', emoji: '💊', defaultType: 'despesa', defaultBudget: 350, color: '#14b8a6' },
  { label: 'Educação', emoji: '📚', defaultType: 'despesa', defaultBudget: 300, color: '#3b82f6' },
  { label: 'Outros', emoji: '📦', defaultType: 'despesa', defaultBudget: 250, color: '#94a3b8' },
]

export const CATEGORY_EMOJIS: Record<TransactionCategory, string> = CATEGORIES.reduce(
  (acc, cat) => {
    acc[cat.label] = cat.emoji
    return acc
  },
  {} as Record<TransactionCategory, string>
)

export const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c.defaultType === 'despesa')
