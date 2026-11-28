export function initDatabaseSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS transactions (
      id TEXT PRIMARY KEY,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `)

  db.exec(`
    CREATE TABLE IF NOT EXISTS category_budgets (
      category TEXT PRIMARY KEY,
      amount REAL NOT NULL DEFAULT 0
    );
  `)

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      label TEXT UNIQUE NOT NULL,
      emoji TEXT NOT NULL DEFAULT '🏷️',
      default_type TEXT NOT NULL DEFAULT 'despesa',
      default_budget REAL NOT NULL DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#6366f1',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `)

  db.exec(`
    CREATE TABLE IF NOT EXISTS mobile_wallet (
      id TEXT PRIMARY KEY,
      wallet_name TEXT NOT NULL,
      wallet_type TEXT NOT NULL,
      card_last_digits TEXT,
      holder_name TEXT,
      balance REAL DEFAULT 0,
      is_connected INTEGER DEFAULT 1,
      linked_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `)

  db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id TEXT PRIMARY KEY,
      text TEXT NOT NULL,
      is_completed INTEGER DEFAULT 0,
      color TEXT NOT NULL DEFAULT '#6366f1',
      created_at TEXT NOT NULL,
      created_timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `)

  db.exec(`
    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `)

  db.exec(`
    CREATE TABLE IF NOT EXISTS sync_profiles (
      sync_code TEXT PRIMARY KEY,
      device_name TEXT,
      snapshot_json TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `)

  // Popula dados iniciais caso a tabela de transações esteja vazia
  const countResult = db.prepare('SELECT COUNT(*) as count FROM transactions').get()
  if (Number(countResult.count) === 0) {
    const insertStmt = db.prepare(`
      INSERT INTO transactions (id, description, amount, type, category, date)
      VALUES (?, ?, ?, ?, ?, ?)
    `)

    const today = new Date().toISOString().slice(0, 10)
    insertStmt.run('1', 'Salário Mensal', 5500.0, 'receita', 'Salário', today)
    insertStmt.run('2', 'Aluguel do Apartamento', 1800.0, 'despesa', 'Moradia', today)
    insertStmt.run('3', 'Compras de Supermercado', 620.5, 'despesa', 'Alimentação', today)
  }

  // Popula orçamentos padrões caso a tabela esteja vazia
  const budgetCount = db.prepare('SELECT COUNT(*) as count FROM category_budgets').get()
  if (Number(budgetCount.count) === 0) {
    const insertBudget = db.prepare(`
      INSERT INTO category_budgets (category, amount)
      VALUES (?, ?)
    `)

    insertBudget.run('Moradia', 2000.0)
    insertBudget.run('Alimentação', 1200.0)
    insertBudget.run('Transporte', 500.0)
    insertBudget.run('Lazer', 400.0)
    insertBudget.run('Saúde', 350.0)
    insertBudget.run('Educação', 300.0)
    insertBudget.run('Outros', 250.0)
  }

  // Popula categorias padrões caso a tabela esteja vazia
  const categoriesCount = db.prepare('SELECT COUNT(*) as count FROM categories').get()
  if (Number(categoriesCount.count) === 0) {
    const insertCat = db.prepare(`
      INSERT INTO categories (id, label, emoji, default_type, default_budget, color)
      VALUES (?, ?, ?, ?, ?, ?)
    `)

    insertCat.run('cat_salario', 'Salário', '💼', 'receita', 0, '#10b981')
    insertCat.run('cat_investimentos', 'Investimentos', '📈', 'receita', 0, '#38bdf8')
    insertCat.run('cat_moradia', 'Moradia', '🏠', 'despesa', 2000, '#6366f1')
    insertCat.run('cat_alimentacao', 'Alimentação', '🍔', 'despesa', 1200, '#f59e0b')
    insertCat.run('cat_transporte', 'Transporte', '🚗', 'despesa', 500, '#ec4899')
    insertCat.run('cat_lazer', 'Lazer', '🎮', 'despesa', 400, '#8b5cf6')
    insertCat.run('cat_saude', 'Saúde', '💊', 'despesa', 350, '#14b8a6')
    insertCat.run('cat_educacao', 'Educação', '📚', 'despesa', 300, '#3b82f6')
    insertCat.run('cat_outros', 'Outros', '📦', 'despesa', 250, '#94a3b8')
  }
}
