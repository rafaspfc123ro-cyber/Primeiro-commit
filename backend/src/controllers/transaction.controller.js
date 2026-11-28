import crypto from 'node:crypto'
import db from '../db/connection.js'

export const TransactionController = {
  // Listar todas as transações ordenadas por data
  getAll(req, res) {
    try {
      const stmt = db.prepare('SELECT id, description, amount, type, category, date FROM transactions ORDER BY date DESC, created_at DESC')
      const transactions = stmt.all()
      res.json(transactions)
    } catch (error) {
      console.error('Erro ao buscar transações:', error)
      res.status(500).json({ error: 'Erro interno ao buscar transações' })
    }
  },

  // Criar nova transação com validação
  create(req, res) {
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
  },

  // Atualizar transação existente
  update(req, res) {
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
  },

  // Deletar uma transação específica
  deleteById(req, res) {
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
  },

  // Limpar todas as transações
  clearAll(req, res) {
    try {
      db.exec('DELETE FROM transactions')
      res.json({ message: 'Todas as transações foram removidas' })
    } catch (error) {
      console.error('Erro ao limpar transações:', error)
      res.status(500).json({ error: 'Erro interno ao limpar transações' })
    }
  },
}
