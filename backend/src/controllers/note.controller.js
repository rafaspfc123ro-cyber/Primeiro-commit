import crypto from 'node:crypto'
import db from '../db/connection.js'

export const NoteController = {
  getAll(req, res) {
    try {
      const rows = db
        .prepare(
          'SELECT id, text, is_completed as isCompleted, color, created_at as createdAt FROM notes ORDER BY created_timestamp DESC'
        )
        .all()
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

  create(req, res) {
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

      db.prepare(
        `
        INSERT INTO notes (id, text, is_completed, color, created_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          text = excluded.text,
          is_completed = excluded.is_completed,
          color = excluded.color
      `
      ).run(id, cleanText, done, color, dateStr)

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

  toggle(req, res) {
    try {
      const { id } = req.params
      const row = db.prepare('SELECT is_completed FROM notes WHERE id = ?').get(id)
      if (!row) {
        return res.status(404).json({ error: 'Nota não encontrada' })
      }

      const nextVal = row.is_completed ? 0 : 1
      db.prepare('UPDATE notes SET is_completed = ? WHERE id = ?').run(nextVal, id)
      res.json({ id, isCompleted: Boolean(nextVal) })
    } catch (error) {
      console.error('Erro ao alternar nota:', error)
      res.status(500).json({ error: 'Erro interno ao atualizar nota' })
    }
  },

  clearCompleted(req, res) {
    try {
      db.exec('DELETE FROM notes WHERE is_completed = 1')
      res.json({ message: 'Notas concluídas removidas com sucesso' })
    } catch (error) {
      console.error('Erro ao limpar notas concluídas:', error)
      res.status(500).json({ error: 'Erro interno ao limpar notas' })
    }
  },

  remove(req, res) {
    try {
      const { id } = req.params
      const result = db.prepare('DELETE FROM notes WHERE id = ?').run(id)
      if (result.changes === 0) {
        return res.status(404).json({ error: 'Nota não encontrada' })
      }
      res.json({ message: 'Nota removida com sucesso' })
    } catch (error) {
      console.error('Erro ao excluir nota:', error)
      res.status(500).json({ error: 'Erro interno ao excluir nota' })
    }
  },
}
