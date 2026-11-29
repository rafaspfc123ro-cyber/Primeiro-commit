import crypto from 'node:crypto'
import db from '../db/connection.js'
import { sendJointNotificationToOthers } from '../services/push.service.js'

function splitJointAmount(total) {
  const safeTotal = Number.isFinite(total) && total > 0 ? Math.round(total * 100) / 100 : 0
  const freeAmount = Math.round(safeTotal * 0.3 * 100) / 100
  const lockedAmount = Math.round((safeTotal - freeAmount) * 100) / 100
  return { freeAmount, lockedAmount }
}

function mapEntry(r) {
  return {
    id: r.id,
    kind: r.kind || 'deposit',
    withdrawTarget: r.withdrawTarget || undefined,
    amount: Number(r.amount),
    freeAmount: Number(r.freeAmount),
    lockedAmount: Number(r.lockedAmount),
    description: r.description,
    date: r.date,
    createdBy: r.createdBy || 'Usuário',
    createdAt: r.createdAt,
  }
}

export const JointController = {
  async getAll(req, res) {
    try {
      const rows = await db.query(
        `SELECT id, kind, withdraw_target AS "withdrawTarget", amount,
                free_amount AS "freeAmount", locked_amount AS "lockedAmount",
                description, date, created_by AS "createdBy", created_at AS "createdAt"
         FROM joint_entries
         ORDER BY created_at DESC`
      )
      res.json(rows.map(mapEntry))
    } catch (error) {
      console.error('Erro ao buscar Conta Conjunta:', error)
      res.status(500).json({ error: 'Erro interno ao buscar Conta Conjunta' })
    }
  },

  async create(req, res) {
    try {
      const { kind = 'deposit', withdrawTarget, amount, description, date, excludeEndpoint } =
        req.body || {}
      const numericAmount = Math.round(Number(amount) * 100) / 100

      if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({ error: 'Informe um valor maior que zero.' })
      }

      const cleanDate = date || new Date().toISOString().slice(0, 10)
      const authorName = req.user.name || 'Usuário'
      const id = `joint-${Date.now()}-${crypto.randomUUID().slice(0, 6)}`

      if (kind === 'withdraw') {
        const target = withdrawTarget === 'locked' ? 'locked' : 'free'

        const created = await db.transaction(async (tx) => {
          const totals = await tx.queryOne(
            `SELECT
               COALESCE(SUM(free_amount), 0) AS free_bal,
               COALESCE(SUM(locked_amount), 0) AS locked_bal
             FROM joint_entries`
          )

          const available =
            target === 'free'
              ? Math.round(Number(totals?.free_bal || 0) * 100) / 100
              : Math.round(Number(totals?.locked_bal || 0) * 100) / 100

          if (numericAmount > available) {
            return { error: `Valor excede o disponível no ${target === 'free' ? 'Saldo Livre' : 'Saldo Não Mexer'}.` }
          }

          const freeAmount = target === 'free' ? -numericAmount : 0
          const lockedAmount = target === 'locked' ? -numericAmount : 0
          const cleanDesc =
            String(description || '').trim() ||
            (target === 'free' ? 'Saída do Saldo Livre' : 'Saída do Saldo Não Mexer')

          await tx.execute(
            `INSERT INTO joint_entries
               (id, kind, withdraw_target, amount, free_amount, locked_amount, description, date, created_by, created_by_id)
             VALUES ($1, 'withdraw', $2, $3, $4, $5, $6, $7, $8, $9)`,
            [id, target, numericAmount, freeAmount, lockedAmount, cleanDesc, cleanDate, authorName, req.user.id]
          )

          return {
            entry: {
              id,
              kind: 'withdraw',
              withdrawTarget: target,
              amount: numericAmount,
              freeAmount,
              lockedAmount,
              description: cleanDesc,
              date: cleanDate,
              createdBy: authorName,
              createdAt: new Date().toISOString(),
            },
          }
        })

        if (created.error) {
          return res.status(400).json({ error: created.error })
        }

        try {
          await sendJointNotificationToOthers({
            actorUserId: req.user.id,
            actorName: authorName,
            excludeEndpoint,
            kind: 'withdraw',
            amount: numericAmount,
            freeAmount: created.entry.freeAmount,
            lockedAmount: created.entry.lockedAmount,
            withdrawTarget: target,
            description: created.entry.description,
          })
        } catch (pushErr) {
          console.warn('Aviso ao enviar push de saída na Conta Conjunta:', pushErr.message)
        }

        return res.status(201).json(created.entry)
      }

      // Entrada (30% Saldo Livre / 70% Saldo Não Mexer)
      const { freeAmount, lockedAmount } = splitJointAmount(numericAmount)
      const cleanDesc = String(description || '').trim() || 'Aporte Conta Conjunta'

      await db.execute(
        `INSERT INTO joint_entries
           (id, kind, withdraw_target, amount, free_amount, locked_amount, description, date, created_by, created_by_id)
         VALUES ($1, 'deposit', NULL, $2, $3, $4, $5, $6, $7, $8)`,
        [id, numericAmount, freeAmount, lockedAmount, cleanDesc, cleanDate, authorName, req.user.id]
      )

      try {
        await sendJointNotificationToOthers({
          actorUserId: req.user.id,
          actorName: authorName,
          excludeEndpoint,
          kind: 'deposit',
          amount: numericAmount,
          freeAmount,
          lockedAmount,
          description: cleanDesc,
        })
      } catch (pushErr) {
        console.warn('Aviso ao enviar push de entrada na Conta Conjunta:', pushErr.message)
      }

      res.status(201).json({
        id,
        kind: 'deposit',
        amount: numericAmount,
        freeAmount,
        lockedAmount,
        description: cleanDesc,
        date: cleanDate,
        createdBy: authorName,
        createdAt: new Date().toISOString(),
      })
    } catch (error) {
      console.error('Erro ao salvar movimentação na Conta Conjunta:', error)
      res.status(500).json({ error: 'Erro interno ao salvar na Conta Conjunta' })
    }
  },

  async remove(req, res) {
    try {
      const { id } = req.params
      const result = await db.execute('DELETE FROM joint_entries WHERE id = $1', [id])
      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Registro não encontrado' })
      }
      res.json({ message: 'Registro removido com sucesso' })
    } catch (error) {
      console.error('Erro ao excluir da Conta Conjunta:', error)
      res.status(500).json({ error: 'Erro interno ao excluir registro' })
    }
  },
}
