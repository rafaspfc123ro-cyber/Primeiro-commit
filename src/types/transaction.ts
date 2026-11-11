export type TransactionType = 'receita' | 'despesa'

export type TransactionCategory =
  | 'Salário'
  | 'Investimentos'
  | 'Alimentação'
  | 'Transporte'
  | 'Moradia'
  | 'Lazer'
  | 'Saúde'
  | 'Educação'
  | 'Outros'

export interface Transaction {
  id: string
  description: string
  amount: number
  type: TransactionType
  category: TransactionCategory
  date: string
}
