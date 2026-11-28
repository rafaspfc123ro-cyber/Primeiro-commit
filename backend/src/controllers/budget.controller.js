import db from '../db/connection.js'

export const BudgetController = {
  // Listar todos os orçamentos por categoria
  getAll(req, res) {
    try {
      const stmt = db.prepare('SELECT category, amount FROM category_budgets')
      const budgets = stmt.all()
      res.json(budgets)
    } catch (error) {
      console.error('Erro ao buscar orçamentos:', error)
      res.status(500).json({ error: 'Erro interno ao buscar orçamentos' })
    }
  },

  // Atualizar ou inserir orçamento de uma categoria específica
  upsert(req, res) {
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
  },

  // Atualizar múltiplos orçamentos em lote
  upsertBatch(req, res) {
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
  },
}
