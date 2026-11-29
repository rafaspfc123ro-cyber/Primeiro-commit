import crypto from 'node:crypto'
import db from '../db/connection.js'

export const TransactionController = {
  // Listar apenas transações do usuário autenticado
  async getAll(req, res) {
    try {
      const userId = req.user.id
      const rows = await db.query(
        'SELECT id, description, amount, type, category, date FROM transactions WHERE user_id = $1 ORDER BY date DESC, created_at DESC',
        [userId]
      )
      res.json(rows.map((r) => ({ ...r, amount: Number(r.amount) })))
    } catch (error) {
      console.error('Erro ao buscar transações:', error)
      res.status(500).json({ error: 'Erro interno ao buscar transações' })
    }
  },

  // Criar nova transação vinculada ao usuário autenticado
  async create(req, res) {
    try {
      const userId = req.user.id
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
      const cleanDescription = description.trim()
      await db.execute(
        `
        INSERT INTO transactions (id, user_id, description, amount, type, category, date)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `,
        [id, userId, cleanDescription, numericAmount, type, category, date]
      )

      res.status(201).json({
        id,
        description: cleanDescription,
        amount: numericAmount,
        type,
        category,
        date,
      })
    } catch (error) {
      console.error('Erro ao salvar transação:', error)
      res.status(500).json({ error: 'Erro interno ao salvar transação' })
    }
  },

  // Atualizar transação existente do usuário autenticado
  async update(req, res) {
    try {
      const userId = req.user.id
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

      const cleanDescription = description.trim()
      const result = await db.execute(
        `
        UPDATE transactions
        SET description = $1, amount = $2, type = $3, category = $4, date = $5
        WHERE id = $6 AND user_id = $7
      `,
        [cleanDescription, numericAmount, type, category, date, id, userId]
      )

      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Transação não encontrada' })
      }

      res.json({
        id,
        description: cleanDescription,
        amount: numericAmount,
        type,
        category,
        date,
      })
    } catch (error) {
      console.error('Erro ao atualizar transação:', error)
      res.status(500).json({ error: 'Erro interno ao atualizar transação' })
    }
  },

  // Deletar uma transação específica do usuário autenticado
  async deleteById(req, res) {
    try {
      const userId = req.user.id
      const { id } = req.params
      const result = await db.execute(
        'DELETE FROM transactions WHERE id = $1 AND user_id = $2',
        [id, userId]
      )
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Transação não encontrada' })
      }
      res.json({ message: 'Transação removida com sucesso' })
    } catch (error) {
      console.error('Erro ao excluir transação:', error)
      res.status(500).json({ error: 'Erro interno ao excluir transação' })
    }
  },

  // Limpar todas as transações do usuário autenticado
  async clearAll(req, res) {
    try {
      const userId = req.user.id
      await db.execute('DELETE FROM transactions WHERE user_id = $1', [userId])
      res.json({ message: 'Todas as transações foram removidas' })
    } catch (error) {
      console.error('Erro ao limpar transações:', error)
      res.status(500).json({ error: 'Erro interno ao limpar transações' })
    }
  },
}
