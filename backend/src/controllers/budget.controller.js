import db from '../db/connection.js'

export const BudgetController = {
  // Listar apenas orçamentos vinculados a categorias ativas de despesa
  async getAll(req, res) {
    try {
      const rows = await db.query(
        `SELECT cb.category, cb.amount
         FROM category_budgets cb
         INNER JOIN categories c ON c.label = cb.category
         WHERE c.default_type = 'despesa'`
      )
      res.json(rows.map((r) => ({ ...r, amount: Number(r.amount) })))
    } catch (error) {
      console.error('Erro ao buscar orçamentos:', error)
      res.status(500).json({ error: 'Erro interno ao buscar orçamentos' })
    }
  },

  // Atualizar ou inserir orçamento de uma categoria específica
  async upsert(req, res) {
    try {
      const { category } = req.params
      const { amount } = req.body

      const numericAmount = Number(amount)
      if (isNaN(numericAmount) || numericAmount < 0) {
        return res.status(400).json({ error: 'Valor do orçamento inválido' })
      }

      await db.execute(
        `
        INSERT INTO category_budgets (category, amount)
        VALUES ($1, $2)
        ON CONFLICT(category) DO UPDATE SET amount = excluded.amount
      `,
        [category, numericAmount]
      )

      res.json({ category, amount: numericAmount })
    } catch (error) {
      console.error('Erro ao salvar orçamento:', error)
      res.status(500).json({ error: 'Erro interno ao salvar orçamento' })
    }
  },

  // Atualizar múltiplos orçamentos em lote
  async upsertBatch(req, res) {
    try {
      const { budgets } = req.body
      if (!Array.isArray(budgets)) {
        return res.status(400).json({ error: 'Formato inválido. Esperado array de orçamentos' })
      }

      const allBudgets = await db.transaction(async (tx) => {
        for (const b of budgets) {
          const val = Number(b.amount)
          if (!isNaN(val) && val >= 0) {
            await tx.execute(
              `
              INSERT INTO category_budgets (category, amount)
              VALUES ($1, $2)
              ON CONFLICT(category) DO UPDATE SET amount = excluded.amount
            `,
              [b.category, val]
            )
          }
        }
        return tx.query('SELECT category, amount FROM category_budgets')
      })

      res.json(allBudgets.map((r) => ({ ...r, amount: Number(r.amount) })))
    } catch (error) {
      console.error('Erro ao salvar lista de orçamentos:', error)
      res.status(500).json({ error: 'Erro interno ao salvar orçamentos' })
    }
  },
}
