import crypto from 'node:crypto'
import db from '../db/connection.js'

function generateSyncCode() {
  const part1 = crypto.randomBytes(2).toString('hex').toUpperCase()
  const part2 = crypto.randomBytes(2).toString('hex').toUpperCase()
  return `FC-${part1}-${part2}`
}

function normalizeCode(raw) {
  return String(raw || '')
    .trim()
    .toUpperCase()
}

async function readFullSnapshot(executor = db) {
  const transactions = (
    await executor.query(
      'SELECT id, description, amount, type, category, date FROM transactions ORDER BY date DESC, created_at DESC'
    )
  ).map((t) => ({ ...t, amount: Number(t.amount) }))

  const budgets = (await executor.query('SELECT category, amount FROM category_budgets')).map((b) => ({
    ...b,
    amount: Number(b.amount),
  }))

  const categories = (
    await executor.query(
      'SELECT id, label, emoji, default_type AS "defaultType", default_budget AS "defaultBudget", color FROM categories ORDER BY created_at ASC'
    )
  ).map((c) => ({ ...c, defaultBudget: Number(c.defaultBudget) }))

  const wallets = (
    await executor.query(
      'SELECT id, wallet_name AS "walletName", wallet_type AS "walletType", card_last_digits AS "cardLastDigits", holder_name AS "holderName", balance, is_connected AS "isConnected", linked_at AS "linkedAt" FROM mobile_wallet WHERE is_connected = 1'
    )
  ).map((w) => ({
    ...w,
    balance: Number(w.balance || 0),
    isConnected: Number(w.isConnected || 0),
  }))

  const notes = (
    await executor.query(
      'SELECT id, text, is_completed AS "isCompleted", color, created_at AS "createdAt" FROM notes ORDER BY created_timestamp DESC'
    )
  ).map((n) => ({ ...n, isCompleted: Boolean(n.isCompleted) }))

  const settingsRows = await executor.query('SELECT key, value FROM app_settings')
  const settings = {}
  for (const r of settingsRows) settings[r.key] = r.value

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    syncCode: settings.syncCode || null,
    transactions,
    budgets,
    categories,
    wallets,
    notes,
    settings,
  }
}

async function applySnapshotToDb(snapshot, mode = 'merge') {
  const txList = Array.isArray(snapshot.transactions) ? snapshot.transactions : []
  const budgetList = Array.isArray(snapshot.budgets) ? snapshot.budgets : []
  const catList = Array.isArray(snapshot.categories) ? snapshot.categories : []
  const walletList = Array.isArray(snapshot.wallets) ? snapshot.wallets : []
  const noteList = Array.isArray(snapshot.notes) ? snapshot.notes : []
  const settingsObj =
    snapshot.settings && typeof snapshot.settings === 'object' ? snapshot.settings : {}

  await db.transaction(async (tx) => {
    if (mode === 'replace') {
      await tx.exec('DELETE FROM transactions')
      await tx.exec('DELETE FROM notes')
      await tx.exec('DELETE FROM mobile_wallet')
      if (budgetList.length > 0) await tx.exec('DELETE FROM category_budgets')
      if (catList.length > 0) await tx.exec('DELETE FROM categories')
    }

    for (const c of catList) {
      if (c && c.label) {
        await tx.execute(
          `
          INSERT INTO categories (id, label, emoji, default_type, default_budget, color)
          VALUES ($1, $2, $3, $4, $5, $6)
          ON CONFLICT(label) DO UPDATE SET
            emoji = excluded.emoji,
            default_budget = excluded.default_budget,
            color = excluded.color
        `,
          [
            c.id || 'cat_' + crypto.randomUUID().slice(0, 8),
            String(c.label).trim(),
            c.emoji || '🎯',
            c.defaultType || 'despesa',
            Number(c.defaultBudget) || 0,
            c.color || '#6366f1',
          ]
        )
      }
    }

    for (const b of budgetList) {
      if (b && b.category) {
        await tx.execute(
          `
          INSERT INTO category_budgets (category, amount)
          VALUES ($1, $2)
          ON CONFLICT(category) DO UPDATE SET amount = excluded.amount
        `,
          [String(b.category), Number(b.amount) || 0]
        )
      }
    }

    for (const t of txList) {
      if (
        t &&
        t.description &&
        Number(t.amount) > 0 &&
        (t.type === 'receita' || t.type === 'despesa')
      ) {
        await tx.execute(
          `
          INSERT INTO transactions (id, description, amount, type, category, date)
          VALUES ($1, $2, $3, $4, $5, $6)
          ON CONFLICT(id) DO UPDATE SET
            description = excluded.description,
            amount = excluded.amount,
            type = excluded.type,
            category = excluded.category,
            date = excluded.date
        `,
          [
            t.id || crypto.randomUUID(),
            String(t.description).trim(),
            Number(t.amount),
            t.type,
            t.category || 'Outros',
            t.date || new Date().toISOString().slice(0, 10),
          ]
        )
      }
    }

    for (const w of walletList) {
      if (w && w.walletName) {
        await tx.execute(
          `
          INSERT INTO mobile_wallet (id, wallet_name, wallet_type, card_last_digits, holder_name, balance, is_connected)
          VALUES ($1, $2, $3, $4, $5, $6, 1)
          ON CONFLICT(id) DO UPDATE SET
            wallet_name = excluded.wallet_name,
            wallet_type = excluded.wallet_type,
            card_last_digits = excluded.card_last_digits,
            holder_name = excluded.holder_name,
            balance = excluded.balance,
            is_connected = 1
        `,
          [
            w.id || 'wal_' + crypto.randomUUID().slice(0, 8),
            w.walletName,
            w.walletType || 'google_pay',
            w.cardLastDigits || '8842',
            w.holderName || 'Usuário',
            Number(w.balance) || 0,
          ]
        )
      }
    }

    for (const n of noteList) {
      if (n && n.text) {
        await tx.execute(
          `
          INSERT INTO notes (id, text, is_completed, color, created_at)
          VALUES ($1, $2, $3, $4, $5)
          ON CONFLICT(id) DO UPDATE SET
            text = excluded.text,
            is_completed = excluded.is_completed,
            color = excluded.color
        `,
          [
            n.id || 'note_' + crypto.randomUUID().slice(0, 8),
            String(n.text).trim(),
            n.isCompleted ? 1 : 0,
            n.color || '#6366f1',
            n.createdAt || new Date().toLocaleDateString('pt-BR'),
          ]
        )
      }
    }

    for (const [k, v] of Object.entries(settingsObj)) {
      if (v !== undefined && v !== null) {
        await tx.execute(
          `
          INSERT INTO app_settings (key, value, updated_at)
          VALUES ($1, $2, CURRENT_TIMESTAMP)
          ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
        `,
          [String(k), String(v)]
        )
      }
    }
  })
}

export const SyncController = {
  // Retorna qual motor de banco está ativo (postgresql vs sqlite)
  async getStatus(req, res) {
    try {
      await db.queryOne('SELECT 1 AS ok')
      res.json({
        connected: true,
        ...db.getStatus(),
      })
    } catch (error) {
      console.error('Erro ao verificar status do banco:', error)
      res.status(500).json({
        connected: false,
        ...db.getStatus(),
        error: error.message,
      })
    }
  },

  // Exporta snapshot completo do banco para backup ou vinculação PC <-> Celular
  async exportAll(req, res) {
    try {
      const snapshot = await readFullSnapshot()
      res.json(snapshot)
    } catch (error) {
      console.error('Erro ao exportar backup:', error)
      res.status(500).json({ error: 'Erro interno ao exportar dados' })
    }
  },

  // Importa / restaura snapshot (merge por padrão para não perder histórico)
  async importAll(req, res) {
    try {
      const { snapshot, mode = 'merge' } = req.body
      const payload = snapshot || req.body
      if (!payload || typeof payload !== 'object') {
        return res.status(400).json({ error: 'Arquivo ou dados de backup inválidos' })
      }

      await applySnapshotToDb(payload, mode === 'replace' ? 'replace' : 'merge')
      const updated = await readFullSnapshot()
      res.json({ message: 'Histórico sincronizado com sucesso', snapshot: updated })
    } catch (error) {
      console.error('Erro ao importar backup:', error)
      res.status(500).json({ error: 'Erro interno ao restaurar dados' })
    }
  },

  // Gera ou obtém um Código de Vínculo único e salva o snapshot do perfil no banco
  async linkProfile(req, res) {
    try {
      const requestedCode = normalizeCode(req.body?.syncCode)
      const deviceName = String(req.body?.deviceName || 'Dispositivo Principal').slice(0, 60)

      const existingSetting = await db.queryOne(
        "SELECT value FROM app_settings WHERE key = 'syncCode'"
      )
      const syncCode = requestedCode || existingSetting?.value || generateSyncCode()

      await db.execute(
        `
        INSERT INTO app_settings (key, value, updated_at)
        VALUES ('syncCode', $1, CURRENT_TIMESTAMP)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
      `,
        [syncCode]
      )

      const snapshot = await readFullSnapshot()
      snapshot.syncCode = syncCode

      await db.execute(
        `
        INSERT INTO sync_profiles (sync_code, device_name, snapshot_json, updated_at)
        VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
        ON CONFLICT(sync_code) DO UPDATE SET
          device_name = excluded.device_name,
          snapshot_json = excluded.snapshot_json,
          updated_at = CURRENT_TIMESTAMP
      `,
        [syncCode, deviceName, JSON.stringify(snapshot)]
      )

      res.json({ syncCode, snapshot })
    } catch (error) {
      console.error('Erro ao vincular perfil:', error)
      res.status(500).json({ error: 'Erro interno ao gerar código de vínculo' })
    }
  },

  // Busca dados de um código de vínculo existente ou atualiza perfil com estado atual
  async getProfile(req, res) {
    try {
      const code = normalizeCode(req.params.code)
      if (!code) {
        return res.status(400).json({ error: 'Código de vínculo inválido' })
      }

      const profile = await db.queryOne(
        'SELECT sync_code, snapshot_json, updated_at FROM sync_profiles WHERE sync_code = $1',
        [code]
      )
      if (!profile) {
        return res.status(404).json({ error: 'Código de vínculo não encontrado neste servidor' })
      }

      const currentSetting = await db.queryOne(
        "SELECT value FROM app_settings WHERE key = 'syncCode'"
      )
      if (currentSetting?.value === code) {
        const live = await readFullSnapshot()
        live.syncCode = code
        return res.json({ syncCode: code, updatedAt: new Date().toISOString(), snapshot: live })
      }

      const parsed = JSON.parse(profile.snapshot_json)
      res.json({ syncCode: code, updatedAt: profile.updated_at, snapshot: parsed })
    } catch (error) {
      console.error('Erro ao buscar perfil de sincronização:', error)
      res.status(500).json({ error: 'Erro interno ao buscar perfil' })
    }
  },
}
