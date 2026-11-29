import crypto from 'node:crypto'
import db from '../db/connection.js'

export const WalletController = {
  // Obter carteiras digitais vinculadas do usuário autenticado
  async getAll(req, res) {
    try {
      const userId = req.user.id
      const wallets = await db.query(
        'SELECT id, wallet_name AS "walletName", wallet_type AS "walletType", card_last_digits AS "cardLastDigits", holder_name AS "holderName", balance, is_connected AS "isConnected", linked_at AS "linkedAt" FROM mobile_wallet WHERE is_connected = 1 AND user_id = $1',
        [userId]
      )
      res.json(
        wallets.map((w) => ({
          ...w,
          balance: Number(w.balance || 0),
          isConnected: Number(w.isConnected || 0),
        }))
      )
    } catch (error) {
      console.error('Erro ao buscar carteiras:', error)
      res.status(500).json({ error: 'Erro ao buscar carteiras' })
    }
  },

  // Vincular carteira do celular do usuário autenticado
  async create(req, res) {
    try {
      const userId = req.user.id
      const { id: bodyId, walletName, walletType, cardLastDigits, holderName, balance = 0 } = req.body
      let id =
        bodyId && typeof bodyId === 'string' && bodyId.trim()
          ? bodyId.trim()
          : 'wal_' + crypto.randomUUID().slice(0, 8)

      const existingOwner = await db.queryOne('SELECT user_id FROM mobile_wallet WHERE id = $1', [id])
      if (existingOwner && existingOwner.user_id !== userId) {
        id = 'wal_' + crypto.randomUUID().slice(0, 8)
      }

      const finalName = walletName || 'Carteira do Celular'
      const finalType = walletType || 'google_pay'
      const finalDigits = cardLastDigits || '8842'
      const finalHolder = holderName || req.user.name || 'Usuário'
      const numBalance = Number(balance) || 0

      await db.execute(
        `
        INSERT INTO mobile_wallet (id, user_id, wallet_name, wallet_type, card_last_digits, holder_name, balance, is_connected)
        VALUES ($1, $2, $3, $4, $5, $6, $7, 1)
        ON CONFLICT(id) DO UPDATE SET
          wallet_name = excluded.wallet_name,
          wallet_type = excluded.wallet_type,
          card_last_digits = excluded.card_last_digits,
          holder_name = excluded.holder_name,
          balance = excluded.balance,
          is_connected = 1
      `,
        [id, userId, finalName, finalType, finalDigits, finalHolder, numBalance]
      )

      res.status(201).json({
        id,
        walletName: finalName,
        walletType: finalType,
        cardLastDigits: finalDigits,
        holderName: finalHolder,
        balance: numBalance,
        isConnected: 1,
      })
    } catch (error) {
      console.error('Erro ao vincular carteira:', error)
      res.status(500).json({ error: 'Erro ao vincular carteira' })
    }
  },

  // Desvincular carteira do usuário autenticado
  async remove(req, res) {
    try {
      const userId = req.user.id
      const { id } = req.params
      await db.execute('DELETE FROM mobile_wallet WHERE id = $1 AND user_id = $2', [id, userId])
      res.json({ message: 'Carteira desvinculada com sucesso' })
    } catch (error) {
      console.error('Erro ao desvincular carteira:', error)
      res.status(500).json({ error: 'Erro ao desvincular carteira' })
    }
  },
}
