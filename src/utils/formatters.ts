import type { Transaction } from '../types/transaction'

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatDate(dateString: string): string {
  if (!dateString) return ''
  const [year, month, day] = dateString.split('-')
  if (!year || !month || !day) return dateString
  return `${day}/${month}/${year}`
}

export function exportTransactionsToCSV(transactions: Transaction[]) {
  const headers = ['ID', 'Descrição', 'Valor', 'Tipo', 'Categoria', 'Data']
  const rows = transactions.map((t) => [
    t.id,
    `"${t.description.replace(/"/g, '""')}"`,
    t.amount.toFixed(2),
    t.type,
    `"${t.category}"`,
    t.date,
  ])

  const csvContent =
    '\uFEFF' + // UTF-8 BOM para garantir acentuação correta no Excel
    [headers.join(';'), ...rows.map((row) => row.join(';'))].join('\r\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `transacoes_${new Date().toISOString().slice(0, 10)}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
