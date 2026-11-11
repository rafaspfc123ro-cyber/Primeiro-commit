import express from 'express'
import cors from 'cors'
import crypto from 'node:crypto'
import db from './db.js'

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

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

// Criar nova transação
app.post('/api/transactions', (req, res) => {
  try {
    const { description, amount, type, category, date } = req.body

    if (!description || amount === undefined || !type || !category || !date) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' })
    }

    const id = crypto.randomUUID()
    const stmt = db.prepare(`
      INSERT INTO transactions (id, description, amount, type, category, date)
      VALUES (?, ?, ?, ?, ?, ?)
    `)

    stmt.run(id, description, Number(amount), type, category, date)

    const newTransaction = {
      id,
      description,
      amount: Number(amount),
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

// Deletar uma transação específica
app.delete('/api/transactions/:id', (req, res) => {
  try {
    const { id } = req.params
    const stmt = db.prepare('DELETE FROM transactions WHERE id = ?')
    stmt.run(id)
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

app.listen(PORT, () => {
  console.log(`🚀 Servidor backend rodando em http://localhost:${PORT}`)
})
