import crypto from 'node:crypto'
import db from '../db/connection.js'

export const TransactionController = {
  // Listar todas as transações ordenadas por data
  async getAll(req, res) {
    try {
      const rows = await db.query(
        'SELECT id, description, amount, type, category, date FROM transactions ORDER BY date DESC, created_at DESC'
      )
      res.json(rows.map((r) => ({ ...r, amount: Number(r.amount) })))
    } catch (error) {
      console.error('Erro ao buscar transações:', error)
      res.status(500).json({ error: 'Erro interno ao buscar transações' })
    }
  },

  // Criar nova transação com validação
  async create(req, res) {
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
      const cleanDescription = description.trim()
      await db.execute(
        `
        INSERT INTO transactions (id, description, amount, type, category, date)
        VALUES ($1, $2, $3, $4, $5, $6)
      `,
        [id, cleanDescription, numericAmount, type, category, date]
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

  // Atualizar transação existente
  async update(req, res) {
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

      const cleanDescription = description.trim()
      const result = await db.execute(
        `
        UPDATE transactions
        SET description = $1, amount = $2, type = $3, category = $4, date = $5
        WHERE id = $6
      `,
        [cleanDescription, numericAmount, type, category, date, id]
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

  // Deletar uma transação específica
  async deleteById(req, res) {
    try {
      const { id } = req.params
      const result = await db.execute('DELETE FROM transactions WHERE id = $1', [id])
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Transação não encontrada' })
      }
      res.json({ message: 'Transação removida com sucesso' })
    } catch (error) {
      console.error('Erro ao excluir transação:', error)
      res.status(500).json({ error: 'Erro interno ao excluir transação' })
    }
  },

  // Limpar todas as transações
  async clearAll(req, res) {
    try {
      await db.exec('DELETE FROM transactions')
      res.json({ message: 'Todas as transações foram removidas' })
    } catch (error) {
      console.error('Erro ao limpar transações:', error)
      res.status(500).json({ error: 'Erro interno ao limpar transações' })
    }
  },
}
