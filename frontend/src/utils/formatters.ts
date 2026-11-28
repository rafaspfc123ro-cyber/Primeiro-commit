import type { Transaction, MonthSummary } from '../types/transaction'

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const MONTH_NAMES_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
]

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

export function formatMonthYear(yearMonth: string): string {
  if (!yearMonth) return ''
  const parts = yearMonth.split('-')
  const year = parts[0] || ''
  const month = parts[1] || ''
  const mIndex = parseInt(month, 10) - 1
  if (mIndex >= 0 && mIndex < 12) {
    return `${MONTH_NAMES[mIndex]} ${year}`
  }
  return yearMonth
}

export function formatShortMonth(yearMonth: string): string {
  if (!yearMonth) return ''
  const parts = yearMonth.split('-')
  const month = parts[1] || ''
  const mIndex = parseInt(month, 10) - 1
  if (mIndex >= 0 && mIndex < 12) {
    return `${MONTH_NAMES_SHORT[mIndex]}`
  }
  return yearMonth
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

export function exportMonthReportToCSV(summary: MonthSummary, transactions: Transaction[]) {
  const lines: string[] = [
    `RELATÓRIO MENSAL - FINANCONTROL`,
    `Período:;${summary.monthName} (${summary.monthKey})`,
    `Data de Emissão:;${new Date().toLocaleDateString('pt-BR')}`,
    ``,
    `INDICADORES GERAIS:`,
    `Entradas Totais;${formatCurrency(summary.income)}`,
    `Saídas Totais;${formatCurrency(summary.expense)}`,
    `Saldo Líquido;${formatCurrency(summary.balance)}`,
    `Taxa de Poupança;${summary.savingsRate.toFixed(1)}%`,
    `Média Diária de Gastos;${formatCurrency(summary.dailyAverageExpense)}`,
    ``,
    `DISTRIBUIÇÃO POR CATEGORIAS:`,
    `Categoria;Valor Gasto;Participação (%)`,
    ...summary.categoryBreakdown.map(
      (c) => `${c.category};${c.amount.toFixed(2)};${c.percentage.toFixed(1)}%`
    ),
    ``,
    `DETALHAMENTO DE LANÇAMENTOS DO MÊS:`,
    `Data;Descrição;Tipo;Categoria;Valor (R$)`,
    ...transactions.map(
      (t) =>
        `${formatDate(t.date)};"${t.description.replace(/"/g, '""')}";${t.type === 'receita' ? 'Receita' : 'Despesa'};"${t.category}";${t.amount.toFixed(2)}`
    ),
  ]

  const csvContent = '\uFEFF' + lines.join('\r\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `relatorio_mensal_${summary.monthKey}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
