import crypto from 'node:crypto'
import db from '../db/connection.js'

export const CategoryController = {
  // Listar todas as categorias com seus emojis, orçamentos padrão e cores
  async getAll(req, res) {
    try {
      const rows = await db.query(
        'SELECT id, label, emoji, default_type AS "defaultType", default_budget AS "defaultBudget", color FROM categories ORDER BY created_at ASC'
      )
      res.json(rows.map((r) => ({ ...r, defaultBudget: Number(r.defaultBudget) })))
    } catch (error) {
      console.error('Erro ao buscar categorias:', error)
      res.status(500).json({ error: 'Erro interno ao buscar categorias' })
    }
  },

  // Criar nova meta / categoria dinamicamente
  async create(req, res) {
    try {
      const { label, emoji, defaultType = 'despesa', defaultBudget = 0, color = '#6366f1' } = req.body
      if (!label || !label.trim()) {
        return res.status(400).json({ error: 'O nome da meta/categoria é obrigatório' })
      }

      const trimmedLabel = label.trim()
      const cleanEmoji = (emoji && emoji.trim()) || '🎯'
      const numBudget = Number(defaultBudget) || 0
      const id = 'cat_' + crypto.randomUUID().slice(0, 8)

      await db.transaction(async (tx) => {
        await tx.execute(
          `
          INSERT INTO categories (id, label, emoji, default_type, default_budget, color)
          VALUES ($1, $2, $3, $4, $5, $6)
          ON CONFLICT(label) DO UPDATE SET
            emoji = excluded.emoji,
            default_budget = excluded.default_budget,
            color = excluded.color
        `,
          [id, trimmedLabel, cleanEmoji, defaultType, numBudget, color]
        )

        if (defaultType === 'despesa') {
          await tx.execute(
            `
            INSERT INTO category_budgets (category, amount)
            VALUES ($1, $2)
            ON CONFLICT(category) DO UPDATE SET amount = excluded.amount
          `,
            [trimmedLabel, numBudget]
          )
        }
      })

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
  async update(req, res) {
    try {
      const oldLabel = decodeURIComponent(req.params.label)
      const { label, emoji, defaultBudget, color } = req.body

      const newLabel = (label && label.trim()) || oldLabel
      const newEmoji = (emoji && emoji.trim()) || '🎯'
      const newBudget = Number(defaultBudget) || 0
      const newColor = color || '#6366f1'

      const updated = await db.transaction(async (tx) => {
        const resCat = await tx.execute(
          `
          UPDATE categories
          SET label = $1, emoji = $2, default_budget = $3, color = $4
          WHERE label = $5
        `,
          [newLabel, newEmoji, newBudget, newColor, oldLabel]
        )

        if (resCat.rowCount === 0) {
          return false
        }

        await tx.execute('DELETE FROM category_budgets WHERE category = $1', [oldLabel])
        await tx.execute(
          `
          INSERT INTO category_budgets (category, amount)
          VALUES ($1, $2)
          ON CONFLICT(category) DO UPDATE SET amount = excluded.amount
        `,
          [newLabel, newBudget]
        )

        if (newLabel !== oldLabel) {
          await tx.execute('UPDATE transactions SET category = $1 WHERE category = $2', [
            newLabel,
            oldLabel,
          ])
        }

        return true
      })

      if (!updated) {
        return res.status(404).json({ error: 'Meta/Categoria não encontrada' })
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
  async remove(req, res) {
    try {
      const label = decodeURIComponent(req.params.label)
      await db.transaction(async (tx) => {
        await tx.execute('DELETE FROM categories WHERE label = $1', [label])
        await tx.execute('DELETE FROM category_budgets WHERE category = $1', [label])
        await tx.execute("UPDATE transactions SET category = 'Outros' WHERE category = $1", [label])
      })
      res.json({ message: 'Meta/Categoria removida com sucesso' })
    } catch (error) {
      console.error('Erro ao excluir categoria/meta:', error)
      res.status(500).json({ error: 'Erro ao excluir categoria/meta' })
    }
  },
}
