/**
 * Script de teste automatizado para o Webhook do Apple Pay (/api/gastos)
 * Execute com: node scripts/test-webhook.js
 */
const BASE_URL = process.env.TEST_API_URL || 'http://localhost:3001'
const API_KEY = process.env.API_SECRET_KEY || 'finan_sec_applepay_2026_x9k2p'

async function runTests() {
  console.log('🧪 Iniciando bateria de testes no Webhook do Apple Pay...\n')
  let passed = 0
  let failed = 0

  async function testCase(title, fn) {
    try {
      await fn()
      console.log(`  ✅ [PASS] ${title}`)
      passed++
    } catch (err) {
      console.error(`  ❌ [FAIL] ${title}:`, err.message)
      failed++
    }
  }

  // 1. Teste Health Check (GET /api/gastos)
  await testCase('GET /api/gastos deve retornar 200 e informações da rota', async () => {
    const res = await fetch(`${BASE_URL}/api/gastos`)
    if (res.status !== 200) throw new Error(`Esperado status 200, recebido ${res.status}`)
    const data = await res.json()
    if (data.status !== 'online') throw new Error(`Esperado status 'online', recebido '${data.status}'`)
  })

  // 2. Teste Bloqueio sem x-api-key (POST /api/gastos)
  await testCase('POST /api/gastos sem cabeçalho x-api-key deve ser bloqueado com 401', async () => {
    const res = await fetch(`${BASE_URL}/api/gastos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ valor: '35.00', local: 'Padaria' }),
    })
    if (res.status !== 401) throw new Error(`Esperado status 401, recebido ${res.status}`)
  })

  // 3. Teste Bloqueio com x-api-key incorreta
  await testCase('POST /api/gastos com x-api-key incorreta deve ser bloqueado com 403', async () => {
    const res = await fetch(`${BASE_URL}/api/gastos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': 'chave_invalida_123',
      },
      body: JSON.stringify({ valor: '35.00', local: 'Padaria' }),
    })
    if (res.status !== 403) throw new Error(`Esperado status 403, recebido ${res.status}`)
  })

  // 4. Teste Envio de gasto com valor em texto formatado em R$
  await testCase('POST /api/gastos com valor "R$ 45,90" e inferência de Alimentação', async () => {
    const res = await fetch(`${BASE_URL}/api/gastos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      },
      body: JSON.stringify({
        valor: 'R$ 45,90',
        local: 'Starbucks Cafeteria',
        cartao: 'Nubank Apple Pay',
      }),
    })
    if (res.status !== 201) throw new Error(`Esperado status 201, recebido ${res.status}`)
    const data = await res.json()
    if (data.transaction.amount !== 45.9) throw new Error(`Esperado valor 45.9, recebido ${data.transaction.amount}`)
    if (data.transaction.category !== 'Alimentação') throw new Error(`Esperado categoria 'Alimentação', recebido ${data.transaction.category}`)
  })

  // 5. Teste Envio de gasto com valor numérico e posto de gasolina
  await testCase('POST /api/gastos com valor numérico 120.5 e inferência de Transporte', async () => {
    const res = await fetch(`${BASE_URL}/api/gastos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      },
      body: JSON.stringify({
        valor: 120.5,
        local: 'Posto Shell Gasolina',
        cartao: 'Itaú Apple Pay',
      }),
    })
    if (res.status !== 201) throw new Error(`Esperado status 201, recebido ${res.status}`)
    const data = await res.json()
    if (data.transaction.amount !== 120.5) throw new Error(`Esperado valor 120.5, recebido ${data.transaction.amount}`)
    if (data.transaction.category !== 'Transporte') throw new Error(`Esperado categoria 'Transporte', recebido ${data.transaction.category}`)
  })

  console.log(`\n📊 Resultado dos testes: ${passed} passaram, ${failed} falharam.\n`)
  if (failed > 0) process.exit(1)
}

runTests().catch((err) => {
  console.error('Erro fatal nos testes:', err)
  process.exit(1)
})
