import express from 'express'
import cors from 'cors'
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import db from './db.js'
import {
  parseMonetaryAmount,
  inferCategoryFromMerchant,
  getTodayDateString,
  getLocalNetworkIp,
} from './utils.js'

// Carregamento de variáveis de ambiente nativo do Node.js
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const envPath = path.resolve(__dirname, '../.env')
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envPath)
  } catch (err) {
    console.warn('Aviso ao carregar .env:', err.message)
  }
}

const app = express()
const PORT = process.env.PORT || 3001
const API_SECRET_KEY = process.env.API_SECRET_KEY || 'finan_sec_applepay_2026_x9k2p'

app.use(cors())
app.use(express.json())

// Middleware de autenticação simples por cabeçalho x-api-key para o iPhone
function requireApiKey(req, res, next) {
  const providedKey = req.headers['x-api-key'] || req.query.apiKey || req.query['x-api-key']

  if (!providedKey) {
    return res.status(401).json({
      error: 'Não autorizado: cabeçalho x-api-key não fornecido.',
      hint: 'Configure o Header "x-api-key" com sua chave secreta no app Atalhos do iPhone.',
    })
  }

  if (providedKey !== API_SECRET_KEY) {
    return res.status(403).json({
      error: 'Acesso negado: chave x-api-key inválida.',
      hint: 'Verifique se a chave no iPhone confere com a variável API_SECRET_KEY no .env do servidor.',
    })
  }

  next()
}

// Endpoint de informações de rede (para QR Code e celular)
app.get('/api/network-info', (req, res) => {
  const ip = getLocalNetworkIp()
  res.json({
    ip,
    port: 5173,
    url: `http://${ip}:5173`,
  })
})

// --- WEBHOOK / ENDPOINT DO APPLE PAY (ATALHOS DO IPHONE) ---
app.post('/api/gastos', requireApiKey, (req, res) => {
  try {
    const { valor, amount, local, comerciante, merchant, cartao, card, categoria, category } = req.body

    const rawAmount = valor !== undefined ? valor : amount
    const parsedAmount = parseMonetaryAmount(rawAmount)

    if (parsedAmount === null) {
      return res.status(400).json({
        error: 'Valor inválido ou ausente.',
        hint: 'Envie um campo "valor" numérico ou texto (ex.: 45.90, "45,90" ou "R$ 45,90").',
        received: req.body,
      })
    }

    const rawLocal = (local || comerciante || merchant || '').trim()
    const cleanLocal = rawLocal || 'Compra Apple Pay'
    const cleanCartao = (cartao || card || '').trim()

    // Monta descrição limpa com o cartão quando disponível
    const description = cleanCartao ? `${cleanLocal} • ${cleanCartao}` : cleanLocal

    // Deduz categoria inteligente se não tiver sido especificada
    const finalCategory = (categoria || category || '').trim() || inferCategoryFromMerchant(cleanLocal)

    const date = getTodayDateString()
    const id = crypto.randomUUID()

    const stmt = db.prepare(`
      INSERT INTO transactions (id, description, amount, type, category, date)
      VALUES (?, ?, ?, ?, ?, ?)
    `)

    stmt.run(id, description, parsedAmount, 'despesa', finalCategory, date)

    // Sincroniza cartão na tabela mobile_wallet se ainda não estiver cadastrado
    if (cleanCartao) {
      try {
        const existingWallet = db.prepare('SELECT id FROM mobile_wallet WHERE wallet_name = ?').get(cleanCartao)
        if (!existingWallet) {
          const walId = 'wal_' + crypto.randomUUID().slice(0, 8)
          db.prepare(`
            INSERT INTO mobile_wallet (id, wallet_name, wallet_type, card_last_digits, holder_name, balance, is_connected)
            VALUES (?, ?, 'apple_pay', 'NFC', 'Apple Pay', 0, 1)
          `).run(walId, cleanCartao)
        }
      } catch (walErr) {
        // Silencioso para não interromper a transação
      }
    }

    console.log(`💳 [Apple Pay] Novo gasto registrado: "${description}" - R$ ${parsedAmount.toFixed(2)} [${finalCategory}]`)

    res.status(201).json({
      success: true,
      message: 'Gasto registrado com sucesso pelo Apple Pay!',
      transaction: {
        id,
        description,
        amount: parsedAmount,
        type: 'despesa',
        category: finalCategory,
        date,
        source: 'apple_pay',
      },
    })
  } catch (error) {
    console.error('Erro ao processar gasto do Apple Pay:', error)
    res.status(500).json({ error: 'Erro interno ao processar gasto do Apple Pay' })
  }
})

// Rota GET de documentação / health check para validação rápida no navegador ou atalho
app.get('/api/gastos', (req, res) => {
  res.json({
    status: 'online',
    endpoint: 'POST /api/gastos',
    description: 'Endpoint para integração com Apple Pay e app Atalhos do iPhone',
    auth: 'Header x-api-key obrigatório',
    examplePayload: {
      valor: 'R$ 45,90',
      local: 'Starbucks',
      cartao: 'Nubank Apple Pay',
    },
  })
})


// Listar todas as transações
app.get('/api/transactions', (req, res) => {
  try {
    const stmt = db.prepare('SELECT id, description, amount, type, category, date FROM transactions ORDER BY date DESC, created_at DESC')
    const transactions = stmt.all()
    res.json(transactions)
  } catch (error) {
    console.error('Erro ao buscar transações:', error)
    res.status(500).json({ error: 'Erro interno ao buscar transações' })
  }
})

// Criar nova transação com validações robustas
app.post('/api/transactions', (req, res) => {
  try {
    const { description, amount, type, category, date } = req.body

    if (!description || amount === undefined || !type || !category || !date) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' })
    }

    const numericAmount = Number(amount)
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: 'O valor deve ser um número positivo maior que zero' })
    }

    if (type !== 'receita' && type !== 'despesa') {
      return res.status(400).json({ error: 'Tipo inválido. Deve ser receita ou despesa' })
    }

    const id = crypto.randomUUID()
    const stmt = db.prepare(`
      INSERT INTO transactions (id, description, amount, type, category, date)
      VALUES (?, ?, ?, ?, ?, ?)
    `)

    stmt.run(id, description.trim(), numericAmount, type, category, date)

    const newTransaction = {
      id,
      description: description.trim(),
      amount: numericAmount,
      type,
      category,
      date,
    }

    res.status(201).json(newTransaction)
  } catch (error) {
    console.error('Erro ao salvar transação:', error)
    res.status(500).json({ error: 'Erro interno ao salvar transação' })
  }
})

// Atualizar transação existente com validação robusta
app.put('/api/transactions/:id', (req, res) => {
  try {
    const { id } = req.params
    const { description, amount, type, category, date } = req.body

    if (!description || amount === undefined || !type || !category || !date) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' })
    }

    const numericAmount = Number(amount)
    if (isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: 'O valor deve ser um número positivo maior que zero' })
    }

    if (type !== 'receita' && type !== 'despesa') {
      return res.status(400).json({ error: 'Tipo inválido. Deve ser receita ou despesa' })
    }

    const stmt = db.prepare(`
      UPDATE transactions
      SET description = ?, amount = ?, type = ?, category = ?, date = ?
      WHERE id = ?
    `)

    const result = stmt.run(description.trim(), numericAmount, type, category, date, id)
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Transação não encontrada' })
    }

    const updated = {
      id,
      description: description.trim(),
      amount: numericAmount,
      type,
      category,
      date,
    }

    res.json(updated)
  } catch (error) {
    console.error('Erro ao atualizar transação:', error)
    res.status(500).json({ error: 'Erro interno ao atualizar transação' })
  }
})

// Deletar uma transação específica
app.delete('/api/transactions/:id', (req, res) => {
  try {
    const { id } = req.params
    const stmt = db.prepare('DELETE FROM transactions WHERE id = ?')
    const result = stmt.run(id)
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Transação não encontrada' })
    }
    res.json({ message: 'Transação removida com sucesso' })
  } catch (error) {
    console.error('Erro ao excluir transação:', error)
    res.status(500).json({ error: 'Erro interno ao excluir transação' })
  }
})

// Limpar todas as transações
app.delete('/api/transactions', (req, res) => {
  try {
    db.exec('DELETE FROM transactions')
    res.json({ message: 'Todas as transações foram removidas' })
  } catch (error) {
    console.error('Erro ao limpar transações:', error)
    res.status(500).json({ error: 'Erro interno ao limpar transações' })
  }
})

// --- ROTAS DE ORÇAMENTO (BUDGETS) ---

// Listar todos os orçamentos por categoria
app.get('/api/budgets', (req, res) => {
  try {
    const stmt = db.prepare('SELECT category, amount FROM category_budgets')
    const budgets = stmt.all()
    res.json(budgets)
  } catch (error) {
    console.error('Erro ao buscar orçamentos:', error)
    res.status(500).json({ error: 'Erro interno ao buscar orçamentos' })
  }
})

// Atualizar ou inserir orçamento de uma categoria específica
app.put('/api/budgets/:category', (req, res) => {
  try {
    const { category } = req.params
    const { amount } = req.body

    const numericAmount = Number(amount)
    if (isNaN(numericAmount) || numericAmount < 0) {
      return res.status(400).json({ error: 'Valor do orçamento inválido' })
    }

    const stmt = db.prepare(`
      INSERT INTO category_budgets (category, amount)
      VALUES (?, ?)
      ON CONFLICT(category) DO UPDATE SET amount = excluded.amount
    `)

    stmt.run(category, numericAmount)
    res.json({ category, amount: numericAmount })
  } catch (error) {
    console.error('Erro ao salvar orçamento:', error)
    res.status(500).json({ error: 'Erro interno ao salvar orçamento' })
  }
})

// Atualizar múltiplos orçamentos em lote
app.put('/api/budgets', (req, res) => {
  try {
    const { budgets } = req.body
    if (!Array.isArray(budgets)) {
      return res.status(400).json({ error: 'Formato inválido. Esperado array de orçamentos' })
    }

    const stmt = db.prepare(`
      INSERT INTO category_budgets (category, amount)
      VALUES (?, ?)
      ON CONFLICT(category) DO UPDATE SET amount = excluded.amount
    `)

    for (const b of budgets) {
      const val = Number(b.amount)
      if (!isNaN(val) && val >= 0) {
        stmt.run(b.category, val)
      }
    }

    const allBudgets = db.prepare('SELECT category, amount FROM category_budgets').all()
    res.json(allBudgets)
  } catch (error) {
    console.error('Erro ao salvar lista de orçamentos:', error)
    res.status(500).json({ error: 'Erro interno ao salvar orçamentos' })
  }
})

// --- ROTAS DINÂMICAS DE CATEGORIAS E METAS ---

// Listar todas as categorias com seus emojis, orçamentos padrão e cores
app.get('/api/categories', (req, res) => {
  try {
    const stmt = db.prepare('SELECT id, label, emoji, default_type as defaultType, default_budget as defaultBudget, color FROM categories ORDER BY created_at ASC')
    const categories = stmt.all()
    res.json(categories)
  } catch (error) {
    console.error('Erro ao buscar categorias:', error)
    res.status(500).json({ error: 'Erro interno ao buscar categorias' })
  }
})

// Criar nova meta / categoria dinamicamente
app.post('/api/categories', (req, res) => {
  try {
    const { label, emoji, defaultType = 'despesa', defaultBudget = 0, color = '#6366f1' } = req.body
    if (!label || !label.trim()) {
      return res.status(400).json({ error: 'O nome da meta/categoria é obrigatório' })
    }

    const trimmedLabel = label.trim()
    const cleanEmoji = (emoji && emoji.trim()) || '🎯'
    const numBudget = Number(defaultBudget) || 0
    const id = 'cat_' + crypto.randomUUID().slice(0, 8)

    // Insere ou atualiza na tabela categories
    const stmtCat = db.prepare(`
      INSERT INTO categories (id, label, emoji, default_type, default_budget, color)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(label) DO UPDATE SET
        emoji = excluded.emoji,
        default_budget = excluded.default_budget,
        color = excluded.color
    `)
    stmtCat.run(id, trimmedLabel, cleanEmoji, defaultType, numBudget, color)

    // Se for do tipo despesa, cadastra automaticamente na tabela de orçamentos também
    if (defaultType === 'despesa') {
      const stmtBudget = db.prepare(`
        INSERT INTO category_budgets (category, amount)
        VALUES (?, ?)
        ON CONFLICT(category) DO UPDATE SET amount = excluded.amount
      `)
      stmtBudget.run(trimmedLabel, numBudget)
    }

    res.status(201).json({
      id,
      label: trimmedLabel,
      emoji: cleanEmoji,
      defaultType,
      defaultBudget: numBudget,
      color,
    })
  } catch (error) {
    console.error('Erro ao criar categoria/meta:', error)
    res.status(500).json({ error: 'Erro ao criar categoria/meta' })
  }
})

// Editar meta/categoria (renomear, alterar emoji, cor, orçamento)
app.put('/api/categories/:label', (req, res) => {
  try {
    const oldLabel = decodeURIComponent(req.params.label)
    const { label, emoji, defaultBudget, color } = req.body

    const newLabel = (label && label.trim()) || oldLabel
    const newEmoji = (emoji && emoji.trim()) || '🎯'
    const newBudget = Number(defaultBudget) || 0
    const newColor = color || '#6366f1'

    // 1. Atualizar categoria
    const stmtCat = db.prepare(`
      UPDATE categories
      SET label = ?, emoji = ?, default_budget = ?, color = ?
      WHERE label = ?
    `)
    const resCat = stmtCat.run(newLabel, newEmoji, newBudget, newColor, oldLabel)
    if (resCat.changes === 0) {
      return res.status(404).json({ error: 'Meta/Categoria não encontrada' })
    }

    // 2. Atualizar tabela category_budgets
    db.prepare('DELETE FROM category_budgets WHERE category = ?').run(oldLabel)
    db.prepare(`
      INSERT INTO category_budgets (category, amount)
      VALUES (?, ?)
      ON CONFLICT(category) DO UPDATE SET amount = excluded.amount
    `).run(newLabel, newBudget)

    // 3. Atualizar transações que usavam a categoria antiga, se o nome mudou
    if (newLabel !== oldLabel) {
      db.prepare('UPDATE transactions SET category = ? WHERE category = ?').run(newLabel, oldLabel)
    }

    res.json({
      label: newLabel,
      emoji: newEmoji,
      defaultBudget: newBudget,
      color: newColor,
    })
  } catch (error) {
    console.error('Erro ao editar categoria/meta:', error)
    res.status(500).json({ error: 'Erro ao editar categoria/meta' })
  }
})

// Excluir categoria / meta
app.delete('/api/categories/:label', (req, res) => {
  try {
    const label = decodeURIComponent(req.params.label)
    db.prepare('DELETE FROM categories WHERE label = ?').run(label)
    db.prepare('DELETE FROM category_budgets WHERE category = ?').run(label)
    // Transfere lançamentos da categoria excluída para 'Outros' para evitar inconsistência
    db.prepare("UPDATE transactions SET category = 'Outros' WHERE category = ?").run(label)
    res.json({ message: 'Meta/Categoria removida com sucesso' })
  } catch (error) {
    console.error('Erro ao excluir categoria/meta:', error)
    res.status(500).json({ error: 'Erro ao excluir categoria/meta' })
  }
})

// --- ROTAS DA CARTEIRA DIGITAL DO CELULAR ---

// Obter carteiras digitais vinculadas
app.get('/api/wallet', (req, res) => {
  try {
    const wallets = db.prepare('SELECT id, wallet_name as walletName, wallet_type as walletType, card_last_digits as cardLastDigits, holder_name as holderName, balance, is_connected as isConnected, linked_at as linkedAt FROM mobile_wallet WHERE is_connected = 1').all()
    res.json(wallets)
  } catch (error) {
    console.error('Erro ao buscar carteiras:', error)
    res.status(500).json({ error: 'Erro ao buscar carteiras' })
  }
})

// Vincular carteira do celular (Google Wallet, Apple Wallet ou Carteira Digital)
app.post('/api/wallet', (req, res) => {
  try {
    const { walletName, walletType, cardLastDigits, holderName, balance = 0 } = req.body
    const id = 'wal_' + crypto.randomUUID().slice(0, 8)
    const stmt = db.prepare(`
      INSERT INTO mobile_wallet (id, wallet_name, wallet_type, card_last_digits, holder_name, balance, is_connected)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `)
    const finalName = walletName || 'Carteira do Celular'
    const finalType = walletType || 'google_pay'
    const finalDigits = cardLastDigits || '8842'
    const finalHolder = holderName || 'Usuário'
    const numBalance = Number(balance) || 0

    stmt.run(id, finalName, finalType, finalDigits, finalHolder, numBalance)

    res.status(201).json({
      id,
      walletName: finalName,
      walletType: finalType,
      cardLastDigits: finalDigits,
      holderName: finalHolder,
      balance: numBalance,
      isConnected: 1,
    })
  } catch (error) {
    console.error('Erro ao vincular carteira:', error)
    res.status(500).json({ error: 'Erro ao vincular carteira' })
  }
})

// Desvincular carteira
app.delete('/api/wallet/:id', (req, res) => {
  try {
    const { id } = req.params
    db.prepare('DELETE FROM mobile_wallet WHERE id = ?').run(id)
    res.json({ message: 'Carteira desvinculada com sucesso' })
  } catch (error) {
    console.error('Erro ao desvincular carteira:', error)
    res.status(500).json({ error: 'Erro ao desvincular carteira' })
  }
})

// Servir arquivos estáticos do frontend (produção / build unificado)
const distPath = path.resolve(__dirname, '../dist')
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath))
  // Fallback SPA para o Vue Router em rotas não-API
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next()
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

// Apenas inicializa o servidor HTTP com porta fixa se não estiver no ambiente Serverless da Vercel
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    const localIp = getLocalNetworkIp()
    console.log(`🚀 Servidor backend rodando em http://localhost:${PORT}`)
    console.log(`📱 Acesso na rede local: http://${localIp}:${PORT}`)
  })
}

export default app
export { app }



