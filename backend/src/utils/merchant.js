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
