import os from 'node:os'

/**
 * Detecta o endereço IPv4 da máquina na rede local para testes em dispositivos móveis
 */
export function getLocalNetworkIp() {
  const nets = os.networkInterfaces()
  for (const name of Object.keys(nets)) {
    const interfaces = nets[name]
    if (!interfaces) continue
    for (const net of interfaces) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address
      }
    }
  }
  return 'localhost'
}
