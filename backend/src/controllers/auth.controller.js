import crypto from 'node:crypto'
import db from '../db/connection.js'
import { seedDefaultCategoriesForUser } from '../db/seed.js'

const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30 // 30 dias

function normalizeName(name) {
  return String(name || '').trim().toLowerCase()
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':')
  if (parts.length !== 2) return false
  const [salt, keyHex] = parts
  const expected = Buffer.from(keyHex, 'hex')
  const actual = crypto.scryptSync(password, salt, 64)
  if (expected.length !== actual.length) return false
  return crypto.timingSafeEqual(expected, actual)
}

async function createSession(executor, userId) {
  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString()
  await executor.execute(
    'INSERT INTO user_sessions (token, user_id, expires_at) VALUES ($1, $2, $3)',
    [token, userId, expiresAt]
  )
  return token
}

export const AuthController = {
  async hasAnyUser(req, res) {
    try {
      const row = await db.queryOne('SELECT COUNT(*) AS count FROM users')
      res.json({ hasAccount: Number(row?.count || 0) > 0 })
    } catch (error) {
      console.error('Erro ao verificar usuários:', error)
      res.status(500).json({ error: 'Erro interno ao verificar usuários' })
    }
  },

  async register(req, res) {
    try {
      const { name, password } = req.body || {}
      const cleanName = String(name || '').trim()
      const norm = normalizeName(cleanName)
      const rawPassword = String(password || '')

      if (!cleanName) {
        return res.status(400).json({ error: 'Informe seu nome.' })
      }
      if (rawPassword.length < 4) {
        return res.status(400).json({ error: 'A senha deve ter pelo menos 4 caracteres.' })
      }

      const result = await db.transaction(async (tx) => {
        const existing = await tx.queryOne(
          'SELECT id FROM users WHERE normalized_name = $1',
          [norm]
        )
        if (existing) {
          return { conflict: true }
        }

        const countRow = await tx.queryOne('SELECT COUNT(*) AS count FROM users')
        const isFirstUser = Number(countRow?.count || 0) === 0
        const role = isFirstUser ? 'master' : 'user'
        const userId = `usr_${crypto.randomUUID()}`
        const passwordHash = hashPassword(rawPassword)

        await tx.execute(
          `INSERT INTO users (id, name, normalized_name, password_hash, role)
           VALUES ($1, $2, $3, $4, $5)`,
          [userId, cleanName, norm, passwordHash, role]
        )

        // Cria apenas categorias base zeradas para este novo usuário
        await seedDefaultCategoriesForUser(tx, userId)

        const token = await createSession(tx, userId)

        return {
          conflict: false,
          token,
          user: {
            id: userId,
            name: cleanName,
            role,
            createdAt: new Date().toISOString(),
          },
        }
      })

      if (result.conflict) {
        return res.status(409).json({
          error: 'Já existe um cadastro com esse nome. Faça login ou escolha outro nome.',
        })
      }

      res.status(201).json({
        token: result.token,
        user: result.user,
      })
    } catch (error) {
      console.error('Erro ao cadastrar usuário:', error)
      res.status(500).json({ error: 'Erro interno ao cadastrar usuário' })
    }
  },

  async login(req, res) {
    try {
      const { name, password } = req.body || {}
      const norm = normalizeName(name)
      const rawPassword = String(password || '')

      if (!norm || !rawPassword) {
        return res.status(400).json({ error: 'Informe nome e senha.' })
      }

      const user = await db.queryOne(
        'SELECT id, name, password_hash AS "passwordHash", role, created_at AS "createdAt" FROM users WHERE normalized_name = $1',
        [norm]
      )

      if (!user || !verifyPassword(rawPassword, user.passwordHash)) {
        return res.status(401).json({ error: 'Nome ou senha incorretos.' })
      }

      const token = await createSession(db, user.id)

      res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          role: user.role === 'master' ? 'master' : 'user',
          createdAt: user.createdAt,
        },
      })
    } catch (error) {
      console.error('Erro ao fazer login:', error)
      res.status(500).json({ error: 'Erro interno ao fazer login' })
    }
  },

  async me(req, res) {
    res.json({ user: req.user })
  },

  async logout(req, res) {
    try {
      if (req.authToken) {
        await db.execute('DELETE FROM user_sessions WHERE token = $1', [req.authToken])
      }
      res.json({ message: 'Sessão encerrada com sucesso' })
    } catch (error) {
      console.error('Erro ao encerrar sessão:', error)
      res.status(500).json({ error: 'Erro interno ao encerrar sessão' })
    }
  },

  // === Gestão exclusiva Master ===
  async listUsers(req, res) {
    try {
      const rows = await db.query(
        'SELECT id, name, role, created_at AS "createdAt" FROM users ORDER BY created_at ASC'
      )
      res.json(
        rows.map((r) => ({
          id: r.id,
          name: r.name,
          role: r.role === 'master' ? 'master' : 'user',
          createdAt: r.createdAt,
        }))
      )
    } catch (error) {
      console.error('Erro ao listar usuários:', error)
      res.status(500).json({ error: 'Erro interno ao listar usuários' })
    }
  },

  async updateUser(req, res) {
    try {
      const { id } = req.params
      const { name, password } = req.body || {}
      const cleanName = String(name || '').trim()
      const norm = normalizeName(cleanName)

      if (!cleanName) {
        return res.status(400).json({ error: 'Informe o nome do usuário.' })
      }

      if (password && String(password).length > 0 && String(password).length < 4) {
        return res.status(400).json({ error: 'A nova senha deve ter pelo menos 4 caracteres.' })
      }

      const conflict = await db.queryOne(
        'SELECT id FROM users WHERE normalized_name = $1 AND id != $2',
        [norm, id]
      )
      if (conflict) {
        return res.status(409).json({ error: 'Já existe outro usuário com esse nome.' })
      }

      let result
      if (password && String(password).length >= 4) {
        const passwordHash = hashPassword(String(password))
        result = await db.execute(
          'UPDATE users SET name = $1, normalized_name = $2, password_hash = $3 WHERE id = $4',
          [cleanName, norm, passwordHash, id]
        )
      } else {
        result = await db.execute(
          'UPDATE users SET name = $1, normalized_name = $2 WHERE id = $3',
          [cleanName, norm, id]
        )
      }

      if (result.rowCount === 0) {
        return res.status(404).json({ error: 'Usuário não encontrado.' })
      }

      const updated = await db.queryOne(
        'SELECT id, name, role, created_at AS "createdAt" FROM users WHERE id = $1',
        [id]
      )
      res.json({ user: updated })
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error)
      res.status(500).json({ error: 'Erro interno ao atualizar usuário' })
    }
  },

  async deleteUser(req, res) {
    try {
      const { id } = req.params
      const target = await db.queryOne('SELECT id, role FROM users WHERE id = $1', [id])
      if (!target) {
        return res.status(404).json({ error: 'Usuário não encontrado.' })
      }
      if (target.role === 'master') {
        return res.status(400).json({ error: 'O usuário Master não pode ser excluído.' })
      }

      await db.transaction(async (tx) => {
        await tx.execute('DELETE FROM transactions WHERE user_id = $1', [id])
        await tx.execute('DELETE FROM category_budgets WHERE user_id = $1', [id])
        await tx.execute('DELETE FROM categories WHERE user_id = $1', [id])
        await tx.execute('DELETE FROM notes WHERE user_id = $1', [id])
        await tx.execute('DELETE FROM mobile_wallet WHERE user_id = $1', [id])
        await tx.execute('DELETE FROM user_settings WHERE user_id = $1', [id])
        await tx.execute('DELETE FROM sync_profiles WHERE user_id = $1', [id])
        await tx.execute('DELETE FROM push_subscriptions WHERE user_id = $1', [id])
        await tx.execute('DELETE FROM user_sessions WHERE user_id = $1', [id])
        await tx.execute('DELETE FROM users WHERE id = $1', [id])
      })

      res.json({ message: 'Usuário excluído com sucesso' })
    } catch (error) {
      console.error('Erro ao excluir usuário:', error)
      res.status(500).json({ error: 'Erro interno ao excluir usuário' })
    }
  },
}
