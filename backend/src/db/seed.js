export async function initDatabaseSchema(db) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      description TEXT NOT NULL,
      amount DOUBLE PRECISION NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  await db.exec(`
    CREATE TABLE IF NOT EXISTS category_budgets (
      category TEXT PRIMARY KEY,
      amount DOUBLE PRECISION NOT NULL DEFAULT 0
    );
  `)

  await db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      label TEXT UNIQUE NOT NULL,
      emoji TEXT NOT NULL DEFAULT '🏷️',
      default_type TEXT NOT NULL DEFAULT 'despesa',
      default_budget DOUBLE PRECISION NOT NULL DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#6366f1',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  await db.exec(`
    CREATE TABLE IF NOT EXISTS mobile_wallet (
      id TEXT PRIMARY KEY,
      wallet_name TEXT NOT NULL,
      wallet_type TEXT NOT NULL,
      card_last_digits TEXT,
      holder_name TEXT,
      balance DOUBLE PRECISION DEFAULT 0,
      is_connected INTEGER DEFAULT 1,
      linked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  await db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      text TEXT NOT NULL,
      is_completed INTEGER DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#6366f1',
      created_at TEXT NOT NULL,
      created_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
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
      device_name TEXT,
      snapshot_json TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `)

  // Tabela transactions inicia vazia para não reinserir lançamentos de exemplo após limpeza

  // Executa seed inicial de categorias/orçamentos apenas uma vez na criação do banco
  const seedFlag = await db.queryOne(
    "SELECT value FROM app_settings WHERE key = 'initial_seed_done'"
  )

  if (!seedFlag) {
    const categoriesCount = await db.queryOne('SELECT COUNT(*) AS count FROM categories')
    const budgetCount = await db.queryOne('SELECT COUNT(*) AS count FROM category_budgets')

    if (Number(categoriesCount?.count || 0) === 0) {
      const defaultCats = [
        ['cat_salario', 'Salário', '💼', 'receita', 0, '#10b981'],
        ['cat_investimentos', 'Investimentos', '📈', 'receita', 0, '#38bdf8'],
        ['cat_moradia', 'Moradia', '🏠', 'despesa', 2000, '#6366f1'],
        ['cat_alimentacao', 'Alimentação', '🍔', 'despesa', 1200, '#f59e0b'],
        ['cat_transporte', 'Transporte', '🚗', 'despesa', 500, '#ec4899'],
        ['cat_lazer', 'Lazer', '🎮', 'despesa', 400, '#8b5cf6'],
        ['cat_saude', 'Saúde', '💊', 'despesa', 350, '#14b8a6'],
        ['cat_educacao', 'Educação', '📚', 'despesa', 300, '#3b82f6'],
        ['cat_outros', 'Outros', '📦', 'despesa', 250, '#94a3b8'],
      ]
      for (const row of defaultCats) {
        await db.execute(
          `INSERT INTO categories (id, label, emoji, default_type, default_budget, color)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT(id) DO NOTHING`,
          row
        )
      }

      if (Number(budgetCount?.count || 0) === 0) {
        const defaultBudgets = [
          ['Moradia', 2000.0],
          ['Alimentação', 1200.0],
          ['Transporte', 500.0],
          ['Lazer', 400.0],
          ['Saúde', 350.0],
          ['Educação', 300.0],
          ['Outros', 250.0],
        ]
        for (const row of defaultBudgets) {
          await db.execute(
            `INSERT INTO category_budgets (category, amount)
             VALUES ($1, $2)
             ON CONFLICT(category) DO NOTHING`,
            row
          )
        }
      }
    }

    await db.execute(
      `INSERT INTO app_settings (key, value)
       VALUES ('initial_seed_done', 'true')
       ON CONFLICT(key) DO NOTHING`
    )
  }
}
