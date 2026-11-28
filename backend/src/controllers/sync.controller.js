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

function readFullSnapshot() {
  const transactions = db
    .prepare('SELECT id, description, amount, type, category, date FROM transactions ORDER BY date DESC, created_at DESC')
    .all()
  const budgets = db.prepare('SELECT category, amount FROM category_budgets').all()
  const categories = db
    .prepare(
      'SELECT id, label, emoji, default_type as defaultType, default_budget as defaultBudget, color FROM categories ORDER BY created_at ASC'
    )
    .all()
  const wallets = db
    .prepare(
      'SELECT id, wallet_name as walletName, wallet_type as walletType, card_last_digits as cardLastDigits, holder_name as holderName, balance, is_connected as isConnected, linked_at as linkedAt FROM mobile_wallet WHERE is_connected = 1'
    )
    .all()
  const notes = db
    .prepare(
      'SELECT id, text, is_completed as isCompleted, color, created_at as createdAt FROM notes ORDER BY created_timestamp DESC'
    )
    .all()
    .map((n) => ({ ...n, isCompleted: Boolean(n.isCompleted) }))

  const settingsRows = db.prepare('SELECT key, value FROM app_settings').all()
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

function applySnapshotToDb(snapshot, mode = 'merge') {
  const txList = Array.isArray(snapshot.transactions) ? snapshot.transactions : []
  const budgetList = Array.isArray(snapshot.budgets) ? snapshot.budgets : []
  const catList = Array.isArray(snapshot.categories) ? snapshot.categories : []
  const walletList = Array.isArray(snapshot.wallets) ? snapshot.wallets : []
  const noteList = Array.isArray(snapshot.notes) ? snapshot.notes : []
  const settingsObj = snapshot.settings && typeof snapshot.settings === 'object' ? snapshot.settings : {}

  db.exec('BEGIN')
  try {
    if (mode === 'replace') {
      db.exec('DELETE FROM transactions')
      db.exec('DELETE FROM notes')
      db.exec('DELETE FROM mobile_wallet')
      if (budgetList.length > 0) db.exec('DELETE FROM category_budgets')
      if (catList.length > 0) db.exec('DELETE FROM categories')
    }

    const upsertCat = db.prepare(`
      INSERT INTO categories (id, label, emoji, default_type, default_budget, color)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(label) DO UPDATE SET
        emoji = excluded.emoji,
        default_budget = excluded.default_budget,
        color = excluded.color
    `)
    for (const c of catList) {
      if (c && c.label) {
        upsertCat.run(
          c.id || 'cat_' + crypto.randomUUID().slice(0, 8),
          String(c.label).trim(),
          c.emoji || '🎯',
          c.defaultType || 'despesa',
          Number(c.defaultBudget) || 0,
          c.color || '#6366f1'
        )
      }
    }

    const upsertBudget = db.prepare(`
      INSERT INTO category_budgets (category, amount)
      VALUES (?, ?)
      ON CONFLICT(category) DO UPDATE SET amount = excluded.amount
    `)
    for (const b of budgetList) {
      if (b && b.category) {
        upsertBudget.run(String(b.category), Number(b.amount) || 0)
      }
    }

    const upsertTx = db.prepare(`
      INSERT INTO transactions (id, description, amount, type, category, date)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        description = excluded.description,
        amount = excluded.amount,
        type = excluded.type,
        category = excluded.category,
        date = excluded.date
    `)
    for (const t of txList) {
      if (t && t.description && Number(t.amount) > 0 && (t.type === 'receita' || t.type === 'despesa')) {
        upsertTx.run(
          t.id || crypto.randomUUID(),
          String(t.description).trim(),
          Number(t.amount),
          t.type,
          t.category || 'Outros',
          t.date || new Date().toISOString().slice(0, 10)
        )
      }
    }

    const upsertWallet = db.prepare(`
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
    for (const w of walletList) {
      if (w && w.walletName) {
        upsertWallet.run(
          w.id || 'wal_' + crypto.randomUUID().slice(0, 8),
          w.walletName,
          w.walletType || 'google_pay',
          w.cardLastDigits || '8842',
          w.holderName || 'Usuário',
          Number(w.balance) || 0
        )
      }
    }

    const upsertNote = db.prepare(`
      INSERT INTO notes (id, text, is_completed, color, created_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        text = excluded.text,
        is_completed = excluded.is_completed,
        color = excluded.color
    `)
    for (const n of noteList) {
      if (n && n.text) {
        upsertNote.run(
          n.id || 'note_' + crypto.randomUUID().slice(0, 8),
          String(n.text).trim(),
          n.isCompleted ? 1 : 0,
          n.color || '#6366f1',
          n.createdAt || new Date().toLocaleDateString('pt-BR')
        )
      }
    }

    const upsertSetting = db.prepare(`
      INSERT INTO app_settings (key, value, updated_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
    `)
    for (const [k, v] of Object.entries(settingsObj)) {
      if (v !== undefined && v !== null) {
        upsertSetting.run(String(k), String(v))
      }
    }

    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}

export const SyncController = {
  // Exporta snapshot completo do banco para backup ou vinculação PC <-> Celular
  exportAll(req, res) {
    try {
      const snapshot = readFullSnapshot()
      res.json(snapshot)
    } catch (error) {
      console.error('Erro ao exportar backup:', error)
      res.status(500).json({ error: 'Erro interno ao exportar dados' })
    }
  },

  // Importa / restaura snapshot (merge por padrão para não perder histórico)
  importAll(req, res) {
    try {
      const { snapshot, mode = 'merge' } = req.body
      const payload = snapshot || req.body
      if (!payload || typeof payload !== 'object') {
        return res.status(400).json({ error: 'Arquivo ou dados de backup inválidos' })
      }

      applySnapshotToDb(payload, mode === 'replace' ? 'replace' : 'merge')
      const updated = readFullSnapshot()
      res.json({ message: 'Histórico sincronizado com sucesso', snapshot: updated })
    } catch (error) {
      console.error('Erro ao importar backup:', error)
      res.status(500).json({ error: 'Erro interno ao restaurar dados' })
    }
  },

  // Gera ou obtém um Código de Vínculo único e salva o snapshot do perfil no banco
  linkProfile(req, res) {
    try {
      const requestedCode = normalizeCode(req.body?.syncCode)
      const deviceName = String(req.body?.deviceName || 'Dispositivo Principal').slice(0, 60)

      const existingSetting = db.prepare("SELECT value FROM app_settings WHERE key = 'syncCode'").get()
      const syncCode = requestedCode || existingSetting?.value || generateSyncCode()

      db.prepare(`
        INSERT INTO app_settings (key, value, updated_at)
        VALUES ('syncCode', ?, CURRENT_TIMESTAMP)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
      `).run(syncCode)

      const snapshot = readFullSnapshot()
      snapshot.syncCode = syncCode

      db.prepare(`
        INSERT INTO sync_profiles (sync_code, device_name, snapshot_json, updated_at)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(sync_code) DO UPDATE SET
          device_name = excluded.device_name,
          snapshot_json = excluded.snapshot_json,
          updated_at = CURRENT_TIMESTAMP
      `).run(syncCode, deviceName, JSON.stringify(snapshot))

      res.json({ syncCode, snapshot })
    } catch (error) {
      console.error('Erro ao vincular perfil:', error)
      res.status(500).json({ error: 'Erro interno ao gerar código de vínculo' })
    }
  },

  // Busca dados de um código de vínculo existente ou atualiza perfil com estado atual
  getProfile(req, res) {
    try {
      const code = normalizeCode(req.params.code)
      if (!code) {
        return res.status(400).json({ error: 'Código de vínculo inválido' })
      }

      const profile = db.prepare('SELECT sync_code, snapshot_json, updated_at FROM sync_profiles WHERE sync_code = ?').get(code)
      if (!profile) {
        return res.status(404).json({ error: 'Código de vínculo não encontrado neste servidor' })
      }

      const currentSetting = db.prepare("SELECT value FROM app_settings WHERE key = 'syncCode'").get()
      if (currentSetting?.value === code) {
        // Retorna estado vivo mais atualizado do banco local
        const live = readFullSnapshot()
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
