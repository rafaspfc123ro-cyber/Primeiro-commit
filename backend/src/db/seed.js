export const BASE_USER_CATEGORIES = [
  ['salario', 'Salário', '💼', 'receita', 0, '#10b981'],
  ['investimentos', 'Investimentos', '📈', 'receita', 0, '#38bdf8'],
  ['moradia', 'Moradia', '🏠', 'despesa', 0, '#6366f1'],
  ['alimentacao', 'Alimentação', '🍔', 'despesa', 0, '#f59e0b'],
  ['transporte', 'Transporte', '🚗', 'despesa', 0, '#ec4899'],
  ['lazer', 'Lazer', '🎮', 'despesa', 0, '#8b5cf6'],
  ['saude', 'Saúde', '💊', 'despesa', 0, '#14b8a6'],
  ['educacao', 'Educação', '📚', 'despesa', 0, '#3b82f6'],
  ['outros', 'Outros', '📦', 'despesa', 0, '#94a3b8'],
]

async function hasColumn(db, tableName, columnName) {
  try {
    await db.queryOne(`SELECT ${columnName} FROM ${tableName} LIMIT 0`)
    return true
  } catch {
    return false
  }
}

export async function seedDefaultCategoriesForUser(db, userId) {
  for (const [slug, label, emoji, defaultType, defaultBudget, color] of BASE_USER_CATEGORIES) {
    const id = `cat_${userId}_${slug}`
    await db.execute(
      `INSERT INTO categories (id, user_id, label, emoji, default_type, default_budget, color)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT(user_id, label) DO NOTHING`,
      [id, userId, label, emoji, defaultType, defaultBudget, color]
    )
  }
}

export async function initDatabaseSchema(db) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      normalized_name TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  await db.exec(`
    CREATE TABLE IF NOT EXISTS user_sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      expires_at TEXT NOT NULL
    );
  `)

  await db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      description TEXT NOT NULL,
      amount DOUBLE PRECISION NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  if (!(await hasColumn(db, 'transactions', 'user_id'))) {
    await db.exec('ALTER TABLE transactions ADD COLUMN user_id TEXT')
    await db.exec("UPDATE transactions SET user_id = '__legacy__' WHERE user_id IS NULL")
  }
  await db.exec('CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);')

  await db.exec(`
    CREATE TABLE IF NOT EXISTS category_budgets (
      user_id TEXT NOT NULL,
      category TEXT NOT NULL,
      amount DOUBLE PRECISION NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, category)
    );
  `)

  if (!(await hasColumn(db, 'category_budgets', 'user_id'))) {
    await db.exec('DROP TABLE IF EXISTS category_budgets_legacy')
    await db.exec('ALTER TABLE category_budgets RENAME TO category_budgets_legacy')
    await db.exec(`
      CREATE TABLE category_budgets (
        user_id TEXT NOT NULL,
        category TEXT NOT NULL,
        amount DOUBLE PRECISION NOT NULL DEFAULT 0,
        PRIMARY KEY (user_id, category)
      );
    `)
    await db.exec('DROP TABLE IF EXISTS category_budgets_legacy')
  }

  await db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      label TEXT NOT NULL,
      emoji TEXT NOT NULL DEFAULT '🏷️',
      default_type TEXT NOT NULL DEFAULT 'despesa',
      default_budget DOUBLE PRECISION NOT NULL DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#6366f1',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (user_id, label)
    );
  `)

  if (!(await hasColumn(db, 'categories', 'user_id'))) {
    await db.exec('DROP TABLE IF EXISTS categories_legacy')
    await db.exec('ALTER TABLE categories RENAME TO categories_legacy')
    await db.exec(`
      CREATE TABLE categories (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        label TEXT NOT NULL,
        emoji TEXT NOT NULL DEFAULT '🏷️',
        default_type TEXT NOT NULL DEFAULT 'despesa',
        default_budget DOUBLE PRECISION NOT NULL DEFAULT 0,
        color TEXT NOT NULL DEFAULT '#6366f1',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE (user_id, label)
      );
    `)
    await db.exec('DROP TABLE IF EXISTS categories_legacy')
  }
  await db.exec('CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);')

  await db.exec(`
    CREATE TABLE IF NOT EXISTS mobile_wallet (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      wallet_name TEXT NOT NULL,
      wallet_type TEXT NOT NULL,
      card_last_digits TEXT,
      holder_name TEXT,
      balance DOUBLE PRECISION DEFAULT 0,
      is_connected INTEGER DEFAULT 1,
      linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  if (!(await hasColumn(db, 'mobile_wallet', 'user_id'))) {
    await db.exec('ALTER TABLE mobile_wallet ADD COLUMN user_id TEXT')
    await db.exec("UPDATE mobile_wallet SET user_id = '__legacy__' WHERE user_id IS NULL")
  }
  await db.exec('CREATE INDEX IF NOT EXISTS idx_mobile_wallet_user_id ON mobile_wallet(user_id);')

  await db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      text TEXT NOT NULL,
      is_completed INTEGER DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#6366f1',
      created_at TEXT NOT NULL,
      created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  if (!(await hasColumn(db, 'notes', 'user_id'))) {
    await db.exec('ALTER TABLE notes ADD COLUMN user_id TEXT')
    await db.exec("UPDATE notes SET user_id = '__legacy__' WHERE user_id IS NULL")
  }
  await db.exec('CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);')

  await db.exec(`
    CREATE TABLE IF NOT EXISTS user_settings (
      user_id TEXT NOT NULL,
      key TEXT NOT NULL,
      value TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, key)
    );
  `)

  await db.exec(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  await db.exec(`
    CREATE TABLE IF NOT EXISTS sync_profiles (
      sync_code TEXT PRIMARY KEY,
      user_id TEXT,
      device_name TEXT,
      snapshot_json TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  if (!(await hasColumn(db, 'sync_profiles', 'user_id'))) {
    await db.exec('ALTER TABLE sync_profiles ADD COLUMN user_id TEXT')
    await db.exec("UPDATE sync_profiles SET user_id = '__legacy__' WHERE user_id IS NULL")
  }

  await db.exec(`
    CREATE TABLE IF NOT EXISTS joint_entries (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL DEFAULT 'deposit',
      withdraw_target TEXT,
      amount DOUBLE PRECISION NOT NULL,
      free_amount DOUBLE PRECISION NOT NULL,
      locked_amount DOUBLE PRECISION NOT NULL,
      description TEXT NOT NULL,
      date TEXT NOT NULL,
      created_by TEXT NOT NULL DEFAULT 'Usuário',
      created_by_id TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  await db.exec(`
    CREATE TABLE IF NOT EXISTS push_subscriptions (
      endpoint TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      user_agent TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)
  await db.exec('CREATE INDEX IF NOT EXISTS idx_push_subs_user_id ON push_subscriptions(user_id);')

  // Sem seed global de transações ou orçamentos: cada nova conta inicia totalmente zerada.
}
