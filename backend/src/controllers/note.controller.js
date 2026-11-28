import crypto from 'node:crypto'
import db from '../db/connection.js'

export const NoteController = {
  async getAll(req, res) {
    try {
      const rows = await db.query(
        'SELECT id, text, is_completed AS "isCompleted", color, created_at AS "createdAt" FROM notes ORDER BY created_timestamp DESC'
      )
      res.json(
        rows.map((r) => ({
          ...r,
          isCompleted: Boolean(r.isCompleted),
        }))
      )
    } catch (error) {
      console.error('Erro ao buscar notas:', error)
      res.status(500).json({ error: 'Erro interno ao buscar notas' })
    }
  },

  async create(req, res) {
    try {
      const { id: bodyId, text, isCompleted = false, color = '#6366f1', createdAt } = req.body
      if (!text || !String(text).trim()) {
        return res.status(400).json({ error: 'O texto da nota é obrigatório' })
      }

      const id =
        bodyId && typeof bodyId === 'string' && bodyId.trim()
          ? bodyId.trim()
          : 'note_' + crypto.randomUUID().slice(0, 8)
      const cleanText = String(text).trim()
      const done = isCompleted ? 1 : 0
      const dateStr = createdAt || new Date().toLocaleDateString('pt-BR')

      await db.execute(
        `
        INSERT INTO notes (id, text, is_completed, color, created_at)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT(id) DO UPDATE SET
          text = excluded.text,
          is_completed = excluded.is_completed,
          color = excluded.color
      `,
        [id, cleanText, done, color, dateStr]
      )

      res.status(201).json({
        id,
        text: cleanText,
        isCompleted: Boolean(done),
        color,
        createdAt: dateStr,
      })
    } catch (error) {
      console.error('Erro ao salvar nota:', error)
      res.status(500).json({ error: 'Erro interno ao salvar nota' })
    }
  },

  async toggle(req, res) {
    try {
      const { id } = req.params
      const row = await db.queryOne('SELECT is_completed FROM notes WHERE id = $1', [id])
      if (!row) {
        return res.status(404).json({ error: 'Nota não encontrada' })
      }

      const nextVal = row.is_completed ? 0 : 1
      await db.execute('UPDATE notes SET is_completed = $1 WHERE id = $2', [nextVal, id])
      res.json({ id, isCompleted: Boolean(nextVal) })
    } catch (error) {
      console.error('Erro ao alternar nota:', error)
      res.status(500).json({ error: 'Erro interno ao atualizar nota' })
    }
  },

  async clearCompleted(req, res) {
    try {
      await db.execute('DELETE FROM notes WHERE is_completed = 1')
      res.json({ message: 'Notas concluídas removidas com sucesso' })
    } catch (error) {
      console.error('Erro ao limpar notas concluídas:', error)
      res.status(500).json({ error: 'Erro interno ao limpar notas' })
    }
  },

  async remove(req, res) {
    try {
      const { id } = req.params
      const result = await db.execute('DELETE FROM notes WHERE id = $1', [id])
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Nota não encontrada' })
      }
      res.json({ message: 'Nota removida com sucesso' })
    } catch (error) {
      console.error('Erro ao excluir nota:', error)
      res.status(500).json({ error: 'Erro interno ao excluir nota' })
    }
  },
}
