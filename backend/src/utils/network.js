import os from 'node:os'

const VIRTUAL_ADAPTER_REGEX = /(vethernet|wsl|hyper-v|virtualbox|vmware|docker|vbox|loopback|tailscale|zerotier|tun|tap)/i

/**
 * Detecta o melhor endereço IPv4 da máquina na rede local (Wi-Fi / Ethernet)
 * evitando adaptadores virtuais (WSL, Hyper-V, Docker, VPN).
 */
export function getLocalNetworkIp() {
  const nets = os.networkInterfaces()
  const candidates = []

  for (const name of Object.keys(nets)) {
    const interfaces = nets[name]
    if (!interfaces) continue

    const isVirtual = VIRTUAL_ADAPTER_REGEX.test(name)
    const isWifiOrEth = /(wi-?fi|wlan|ethernet|en0|eth0)/i.test(name)

    for (const net of interfaces) {
      if (net.family === 'IPv4' && !net.internal) {
        let score = 0
        if (!isVirtual) score += 10
        if (isWifiOrEth) score += 5
        if (net.address.startsWith('192.168.')) score += 4
        else if (net.address.startsWith('10.')) score += 3
        else if (net.address.startsWith('172.')) score += 1

        candidates.push({ address: net.address, score })
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score)
  return candidates[0]?.address || 'localhost'
}
