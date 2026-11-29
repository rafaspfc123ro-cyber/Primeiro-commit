import db from '../db/connection.js'

export const SettingController = {
  async getAll(req, res) {
    try {
      const userId = req.user.id
      const rows = await db.query(
        'SELECT key, value FROM user_settings WHERE user_id = $1',
        [userId]
      )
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
      const userId = req.user.id
      const entries = req.body
      if (!entries || typeof entries !== 'object') {
        return res.status(400).json({ error: 'Dados inválidos' })
      }

      const rows = await db.transaction(async (tx) => {
        for (const [k, v] of Object.entries(entries)) {
          if (v !== undefined && v !== null) {
            await tx.execute(
              `
              INSERT INTO user_settings (user_id, key, value, updated_at)
              VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
              ON CONFLICT(user_id, key) DO UPDATE SET
                value = excluded.value,
                updated_at = CURRENT_TIMESTAMP
            `,
              [userId, String(k), String(v)]
            )
          }
        }
        return tx.query('SELECT key, value FROM user_settings WHERE user_id = $1', [userId])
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
