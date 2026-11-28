import db from '../db/connection.js'

export const SettingController = {
  async getAll(req, res) {
    try {
      const rows = await db.query('SELECT key, value FROM app_settings')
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

  async update(req, res) {
    try {
      const entries = req.body
      if (!entries || typeof entries !== 'object') {
        return res.status(400).json({ error: 'Dados inválidos' })
      }

      const rows = await db.transaction(async (tx) => {
        for (const [k, v] of Object.entries(entries)) {
          if (v !== undefined && v !== null) {
            await tx.execute(
              `
              INSERT INTO app_settings (key, value, updated_at)
              VALUES ($1, $2, CURRENT_TIMESTAMP)
              ON CONFLICT(key) DO UPDATE SET
                value = excluded.value,
                updated_at = CURRENT_TIMESTAMP
            `,
              [String(k), String(v)]
            )
          }
        }
        return tx.query('SELECT key, value FROM app_settings')
      })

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
