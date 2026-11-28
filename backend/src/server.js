import app from './app.js'
import db from './db/connection.js'
import { PORT } from './config/index.js'
import { getLocalNetworkIp } from './utils/network.js'

app.listen(PORT, () => {
  const localIp = getLocalNetworkIp()
  const dbLabel = db.isPostgres
    ? 'PostgreSQL (Conectado via DATABASE_URL)'
    : 'SQLite local (Configure DATABASE_URL no .env para usar PostgreSQL)'
  console.log(`🚀 Servidor backend rodando em http://localhost:${PORT}`)
  console.log(`📱 Acesso na rede local: http://${localIp}:${PORT}`)
  console.log(`🗄️  Banco de dados: ${dbLabel}`)
})
