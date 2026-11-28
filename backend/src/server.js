import app from './app.js'
import { PORT } from './config/index.js'
import { getLocalNetworkIp } from './utils/network.js'

app.listen(PORT, () => {
  const localIp = getLocalNetworkIp()
  console.log(`🚀 Servidor backend rodando em http://localhost:${PORT}`)
  console.log(`📱 Acesso na rede local: http://${localIp}:${PORT}`)
})
