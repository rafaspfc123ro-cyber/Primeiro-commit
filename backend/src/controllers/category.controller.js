import crypto from 'node:crypto'
import db from '../db/connection.js'

export const CategoryController = {
  // Listar todas as categorias com seus emojis, orçamentos padrão e cores
  getAll(req, res) {
    try {
      const stmt = db.prepare('SELECT id, label, emoji, default_type as defaultType, default_budget as defaultBudget, color FROM categories ORDER BY created_at ASC')
      const categories = stmt.all()
      res.json(categories)
    } catch (error) {
      console.error('Erro ao buscar categorias:', error)
      res.status(500).json({ error: 'Erro interno ao buscar categorias' })
    }
  },

  // Criar nova meta / categoria dinamicamente
  create(req, res) {
    try {
      const { label, emoji, defaultType = 'despesa', defaultBudget = 0, color = '#6366f1' } = req.body
      if (!label || !label.trim()) {
        return res.status(400).json({ error: 'O nome da meta/categoria é obrigatório' })
      }

      const trimmedLabel = label.trim()
      const cleanEmoji = (emoji && emoji.trim()) || '🎯'
      const numBudget = Number(defaultBudget) || 0
      const id = 'cat_' + crypto.randomUUID().slice(0, 8)

      const stmtCat = db.prepare(`
        INSERT INTO categories (id, label, emoji, default_type, default_budget, color)
        VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(label) DO UPDATE SET
          emoji = excluded.emoji,
          default_budget = excluded.default_budget,
          color = excluded.color
      `)
      stmtCat.run(id, trimmedLabel, cleanEmoji, defaultType, numBudget, color)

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
  },

  // Editar meta/categoria (renomear, alterar emoji, cor, orçamento)
  update(req, res) {
    try {
      const oldLabel = decodeURIComponent(req.params.label)
      const { label, emoji, defaultBudget, color } = req.body

      const newLabel = (label && label.trim()) || oldLabel
      const newEmoji = (emoji && emoji.trim()) || '🎯'
      const newBudget = Number(defaultBudget) || 0
      const newColor = color || '#6366f1'

      const stmtCat = db.prepare(`
        UPDATE categories
        SET label = ?, emoji = ?, default_budget = ?, color = ?
        WHERE label = ?
      `)
      const resCat = stmtCat.run(newLabel, newEmoji, newBudget, newColor, oldLabel)
      if (resCat.changes === 0) {
        return res.status(404).json({ error: 'Meta/Categoria não encontrada' })
      }

      db.prepare('DELETE FROM category_budgets WHERE category = ?').run(oldLabel)
      db.prepare(`
        INSERT INTO category_budgets (category, amount)
        VALUES (?, ?)
        ON CONFLICT(category) DO UPDATE SET amount = excluded.amount
      `).run(newLabel, newBudget)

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
  },

  // Excluir categoria / meta
  remove(req, res) {
    try {
      const label = decodeURIComponent(req.params.label)
      db.prepare('DELETE FROM categories WHERE label = ?').run(label)
      db.prepare('DELETE FROM category_budgets WHERE category = ?').run(label)
      db.prepare("UPDATE transactions SET category = 'Outros' WHERE category = ?").run(label)
      res.json({ message: 'Meta/Categoria removida com sucesso' })
    } catch (error) {
      console.error('Erro ao excluir categoria/meta:', error)
      res.status(500).json({ error: 'Erro ao excluir categoria/meta' })
    }
  },
}
