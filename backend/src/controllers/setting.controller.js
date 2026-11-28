import db from '../db/connection.js'

export const SettingController = {
  getAll(req, res) {
    try {
      const rows = db.prepare('SELECT key, value FROM app_settings').all()
      const settings = {}
      for (const r of rows) {
        settings[r.key] = r.value
      }
      res.json(settings)
    } catch (error) {
      console.error('Erro ao buscar configurações:', error)
      res.status(500).json({ error: 'Erro interno ao buscar configurações' })
    }
  },

  update(req, res) {
    try {
      const entries = req.body
      if (!entries || typeof entries !== 'object') {
        return res.status(400).json({ error: 'Dados inválidos' })
      }

      const stmt = db.prepare(`
        INSERT INTO app_settings (key, value, updated_at)
        VALUES (?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(key) DO UPDATE SET
          value = excluded.value,
          updated_at = CURRENT_TIMESTAMP
      `)

      for (const [k, v] of Object.entries(entries)) {
        if (v !== undefined && v !== null) {
          stmt.run(String(k), String(v))
        }
      }

      const rows = db.prepare('SELECT key, value FROM app_settings').all()
      const settings = {}
      for (const r of rows) {
        settings[r.key] = r.value
      }
      res.json(settings)
    } catch (error) {
      console.error('Erro ao salvar configurações:', error)
      res.status(500).json({ error: 'Erro interno ao salvar configurações' })
    }
  },
}
