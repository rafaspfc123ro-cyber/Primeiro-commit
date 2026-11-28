/**
 * Converte valores monetários flexíveis (número, string com R$, formato brasileiro ou internacional)
 * para um número float com duas casas decimais.
 */
export function parseMonetaryAmount(value) {
  if (value === null || value === undefined) return null

  if (typeof value === 'number') {
    return Number.isFinite(value) && value > 0 ? Math.round(value * 100) / 100 : null
  }

  if (typeof value !== 'string') return null

  // Remove caracteres que não sejam dígitos, vírgula ou ponto
  let cleaned = value.replace(/[^\d.,]/g, '').trim()
  if (!cleaned) return null

  const hasComma = cleaned.includes(',')
  const hasDot = cleaned.includes('.')

  if (hasComma && hasDot) {
    const lastCommaIndex = cleaned.lastIndexOf(',')
    const lastDotIndex = cleaned.lastIndexOf('.')

    if (lastCommaIndex > lastDotIndex) {
      // Padrão brasileiro: 1.250,50 -> remove pontos e substitui vírgula por ponto
      cleaned = cleaned.replace(/\./g, '').replace(',', '.')
    } else {
      // Padrão internacional: 1,250.50 -> remove vírgulas
      cleaned = cleaned.replace(/,/g, '')
    }
  } else if (hasComma) {
    // Apenas vírgula: "45,90" -> substitui por ponto
    cleaned = cleaned.replace(',', '.')
  }

  const num = parseFloat(cleaned)
  if (isNaN(num) || !Number.isFinite(num) || num <= 0) return null

  return Math.round(num * 100) / 100
}
