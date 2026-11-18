import os from 'node:os'

/**
 * Converte valores monetários flexíveis (número, string com R$, formato brasileiro ou internacional)
 * para um número float com duas casas decimais.
 * Exemplos aceitos:
 *  - 45.9
 *  - "45,90"
 *  - "R$ 45,90"
 *  - "R$ 1.250,50"
 *  - "1250.50"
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

/**
 * Deduz a categoria do gasto automaticamente com base no nome do estabelecimento/comerciante.
 */
export function inferCategoryFromMerchant(merchant) {
  if (!merchant || typeof merchant !== 'string') return 'Outros'

  const text = merchant
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  const rules = [
    {
      category: 'Alimentação',
      keywords: [
        'mercado', 'supermercado', 'padaria', 'pao de acucar', 'carrefour',
        'hortifruti', 'acougue', 'atacadao', 'assai', 'restaurante', 'ifood',
        'burger', 'mcdonald', 'outback', 'pizza', 'lanchonete', 'cafe',
        'starbucks', 'subway', 'bar', 'churrascaria', 'sushi', 'doceria',
        'sorvete', 'bistro', 'panificadora', 'quitanda', 'confeitaria'
      ]
    },
    {
      category: 'Transporte',
      keywords: [
        'uber', '99app', '99 tecnologia', 'posto', 'gasolina', 'combustivel',
        'ipiranga', 'shell', 'br distribuidora', 'estacionamento', 'pedagio',
        'sem parar', 'veloe', 'conectcar', 'metro', 'onibus', 'bilhete unico',
        'estapar', 'autopass'
      ]
    },
    {
      category: 'Saúde',
      keywords: [
        'farmacia', 'drogaria', 'drogasil', 'raia', 'pacheco', 'droga sao paulo',
        'hospital', 'clinica', 'medico', 'consulta', 'laboratorio', 'dentista',
        'otica', 'exame', 'fleury', 'delboni', 'lavoisier'
      ]
    },
    {
      category: 'Lazer',
      keywords: [
        'cinema', 'cinemark', 'cinepolis', 'netflix', 'spotify', 'ingresso',
        'show', 'teatro', 'jogo', 'steam', 'playstation', 'xbox', 'nintendo',
        'parque', 'viagem', 'hotel', 'airbnb', 'booking'
      ]
    },
    {
      category: 'Educação',
      keywords: [
        'livraria', 'saraiva', 'leitura', 'udemy', 'alura', 'curso',
        'escola', 'faculdade', 'universidade', 'colegio', 'idiomas',
        'cultura inglesa', 'livro', 'hotmart'
      ]
    },
    {
      category: 'Moradia',
      keywords: [
        'aluguel', 'condominio', 'luz', 'enel', 'cpfl', 'cemig', 'agua',
        'sabesp', 'sanepar', 'copasa', 'gas', 'comgas', 'internet', 'claro',
        'vivo', 'tim', 'oi', 'leroy merlin', 'telhanorte', 'tok&stok', 'c&c'
      ]
    }
  ]

  for (const rule of rules) {
    if (rule.keywords.some((kw) => text.includes(kw))) {
      return rule.category
    }
  }

  return 'Outros'
}

/**
 * Retorna a data local atual no formato YYYY-MM-DD respeitando o fuso de Brasília
 */
export function getTodayDateString() {
  const now = new Date()
  // Ajuste seguro para timezone pt-BR
  const options = { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }
  const formatter = new Intl.DateTimeFormat('en-CA', options) // formato ISO: YYYY-MM-DD
  return formatter.format(now)
}

/**
 * Detecta o endereço IPv4 da máquina na rede local para facilitar o teste em dispositivos móveis
 */
export function getLocalNetworkIp() {
  const nets = os.networkInterfaces()
  for (const name of Object.keys(nets)) {
    const interfaces = nets[name]
    if (!interfaces) continue
    for (const net of interfaces) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address
      }
    }
  }
  return 'localhost'
}
