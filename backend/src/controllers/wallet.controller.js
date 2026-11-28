import crypto from 'node:crypto'
import db from '../db/connection.js'

export const WalletController = {
  // Obter carteiras digitais vinculadas
  getAll(req, res) {
    try {
      const wallets = db.prepare('SELECT id, wallet_name as walletName, wallet_type as walletType, card_last_digits as cardLastDigits, holder_name as holderName, balance, is_connected as isConnected, linked_at as linkedAt FROM mobile_wallet WHERE is_connected = 1').all()
      res.json(wallets)
    } catch (error) {
      console.error('Erro ao buscar carteiras:', error)
      res.status(500).json({ error: 'Erro ao buscar carteiras' })
    }
  },

  // Vincular carteira do celular
  create(req, res) {
    try {
      const { id: bodyId, walletName, walletType, cardLastDigits, holderName, balance = 0 } = req.body
      const id = bodyId && typeof bodyId === 'string' && bodyId.trim()
        ? bodyId.trim()
        : 'wal_' + crypto.randomUUID().slice(0, 8)
      const stmt = db.prepare(`
        INSERT INTO mobile_wallet (id, wallet_name, wallet_type, card_last_digits, holder_name, balance, is_connected)
        VALUES (?, ?, ?, ?, ?, ?, 1)
        ON CONFLICT(id) DO UPDATE SET
          wallet_name = excluded.wallet_name,
          wallet_type = excluded.wallet_type,
          card_last_digits = excluded.card_last_digits,
          holder_name = excluded.holder_name,
          balance = excluded.balance,
          is_connected = 1
      `)
      const finalName = walletName || 'Carteira do Celular'
      const finalType = walletType || 'google_pay'
      const finalDigits = cardLastDigits || '8842'
      const finalHolder = holderName || 'Usuário'
      const numBalance = Number(balance) || 0

      stmt.run(id, finalName, finalType, finalDigits, finalHolder, numBalance)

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

  // Desvincular carteira
  remove(req, res) {
    try {
      const { id } = req.params
      db.prepare('DELETE FROM mobile_wallet WHERE id = ?').run(id)
      res.json({ message: 'Carteira desvinculada com sucesso' })
    } catch (error) {
      console.error('Erro ao desvincular carteira:', error)
      res.status(500).json({ error: 'Erro ao desvincular carteira' })
    }
  },
}
