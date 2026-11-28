/**
 * Retorna a data local atual no formato YYYY-MM-DD respeitando o fuso de Brasília
 */
export function getTodayDateString() {
  const now = new Date()
  const options = { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }
  const formatter = new Intl.DateTimeFormat('en-CA', options) // ISO: YYYY-MM-DD
  return formatter.format(now)
}
