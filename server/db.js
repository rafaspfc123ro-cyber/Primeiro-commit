import { DatabaseSync } from 'node:sqlite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dbPath = path.join(__dirname, 'database.sqlite')

const db = new DatabaseSync(dbPath)

// Criação da tabela de transações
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

// Popula dados iniciais caso a tabela esteja vazia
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

export default db
