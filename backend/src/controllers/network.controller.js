import { getLocalNetworkIp } from '../utils/network.js'

export const NetworkController = {
  // Retorna informações de rede local para geração de QR Code e acesso mobile
  getInfo(req, res) {
    const ip = getLocalNetworkIp()
    res.json({
      ip,
      port: 5173,
      url: `http://${ip}:5173`,
    })
  },
}
