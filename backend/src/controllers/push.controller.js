import db from '../db/connection.js'
import { getVapidKeys } from '../services/push.service.js'

export const PushController = {
  async getPublicKey(req, res) {
    try {
      const { publicKey } = await getVapidKeys()
      res.json({ publicKey })
    } catch (error) {
      console.error('Erro ao obter chave pública VAPID:', error)
      res.status(500).json({ error: 'Erro interno ao obter chave de notificação' })
    }
  },

  async getStatus(req, res) {
    try {
      const endpoint = String(req.query.endpoint || '').trim()
      if (endpoint) {
        const row = await db.queryOne(
          'SELECT endpoint FROM push_subscriptions WHERE endpoint = $1 AND user_id = $2',
          [endpoint, req.user.id]
        )
        return res.json({ subscribed: Boolean(row) })
      }

      const row = await db.queryOne(
        'SELECT COUNT(*) AS count FROM push_subscriptions WHERE user_id = $1',
        [req.user.id]
      )
      res.json({ subscribed: Number(row?.count || 0) > 0 })
    } catch (error) {
      console.error('Erro ao verificar status de notificações:', error)
      res.status(500).json({ error: 'Erro interno ao verificar notificações' })
    }
  },

  async subscribe(req, res) {
    try {
      const { subscription } = req.body || {}
      const endpoint = subscription?.endpoint
      const p256dh = subscription?.keys?.p256dh
      const auth = subscription?.keys?.auth

      if (!endpoint || !p256dh || !auth) {
        return res.status(400).json({ error: 'Inscrição Push inválida.' })
      }

      const userAgent = String(req.headers['user-agent'] || '').slice(0, 200)

      await db.execute(
        `INSERT INTO push_subscriptions (endpoint, user_id, p256dh, auth, user_agent, updated_at)
         VALUES ($1, $2, $3, $4, $5, CURRENT_TIMESTAMP)
         ON CONFLICT(endpoint) DO UPDATE SET
           user_id = excluded.user_id,
           p256dh = excluded.p256dh,
           auth = excluded.auth,
           user_agent = excluded.user_agent,
           updated_at = CURRENT_TIMESTAMP`,
        [endpoint, req.user.id, p256dh, auth, userAgent]
      )

      res.status(201).json({ subscribed: true })
    } catch (error) {
      console.error('Erro ao salvar inscrição Push:', error)
      res.status(500).json({ error: 'Erro interno ao ativar notificações' })
    }
  },

  async unsubscribe(req, res) {
    try {
      const { endpoint } = req.body || {}
      if (endpoint) {
        await db.execute(
          'DELETE FROM push_subscriptions WHERE endpoint = $1 AND user_id = $2',
          [endpoint, req.user.id]
        )
      }
      res.json({ subscribed: false })
    } catch (error) {
      console.error('Erro ao cancelar inscrição Push:', error)
      res.status(500).json({ error: 'Erro interno ao desativar notificações' })
    }
  },
}
