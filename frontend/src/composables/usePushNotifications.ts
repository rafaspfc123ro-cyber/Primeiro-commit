import { ref, computed } from 'vue'
import { getAuthToken, getAuthHeaders, handleUnauthorized } from './useAuth'

const isSubscribed = ref(false)
const isBusy = ref(false)
const pushMessage = ref('')
const pushError = ref('')
const currentEndpoint = ref('')

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const buffer = new ArrayBuffer(rawData.length)
  const outputArray = new Uint8Array(buffer)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export function getCurrentPushEndpoint(): string {
  return currentEndpoint.value
}

export function usePushNotifications() {
  const isSupported = computed(() => {
    if (typeof window === 'undefined') return false
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
  })

  const isIos = computed(() => {
    if (typeof navigator === 'undefined') return false
    return /iphone|ipad|ipod/i.test(navigator.userAgent)
  })

  const isStandalone = computed(() => {
    if (typeof window === 'undefined') return false
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true
    )
  })

  const needsIosInstall = computed(() => isIos.value && !isStandalone.value)

  async function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return null
    const reg = await navigator.serviceWorker.register('/sw.js')
    await navigator.serviceWorker.ready
    return reg
  }

  async function syncPushStatus() {
    pushError.value = ''
    if (!isSupported.value || !getAuthToken()) {
      isSubscribed.value = false
      return
    }

    try {
      const reg = await registerServiceWorker()
      if (!reg) return
      const existing = await reg.pushManager.getSubscription()
      if (!existing) {
        currentEndpoint.value = ''
        isSubscribed.value = false
        return
      }

      currentEndpoint.value = existing.endpoint
      // Garante que a inscrição do aparelho esteja associada ao usuário autenticado atual no banco
      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ subscription: existing.toJSON() }),
      })
      if (res.status === 401) {
        handleUnauthorized()
        return
      }
      isSubscribed.value = res.ok
    } catch {
      // ignore offline
    }
  }

  async function enablePushNotifications(): Promise<boolean> {
    pushError.value = ''
    pushMessage.value = ''

    if (!getAuthToken()) {
      pushError.value = 'Faça login para ativar as notificações.'
      return false
    }

    if (needsIosInstall.value) {
      pushError.value =
        'No iPhone, toque em Compartilhar → "Adicionar à Tela de Início" e abra o app por lá para ativar notificações.'
      return false
    }

    if (!isSupported.value) {
      pushError.value = 'Este navegador não suporta notificações Web Push.'
      return false
    }

    isBusy.value = true
    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        pushError.value = 'Permissão de notificação negada no aparelho.'
        isSubscribed.value = false
        return false
      }

      const keyRes = await fetch('/api/push/vapid-public-key', {
        headers: getAuthHeaders(),
      })
      if (keyRes.status === 401) {
        handleUnauthorized()
        return false
      }
      if (!keyRes.ok) {
        throw new Error('Falha ao obter chave de notificação do servidor.')
      }
      const { publicKey } = await keyRes.json()
      if (!publicKey) {
        throw new Error('Chave pública VAPID não configurada.')
      }

      const reg = await registerServiceWorker()
      if (!reg) {
        throw new Error('Service Worker indisponível.')
      }

      let sub = await reg.pushManager.getSubscription()
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey),
        })
      }

      const saveRes = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ subscription: sub.toJSON() }),
      })
      if (saveRes.status === 401) {
        handleUnauthorized()
        return false
      }
      if (!saveRes.ok) {
        throw new Error('Não foi possível salvar a notificação no servidor.')
      }

      currentEndpoint.value = sub.endpoint
      isSubscribed.value = true
      pushMessage.value = 'Notificações ativadas neste aparelho!'
      return true
    } catch (err: unknown) {
      pushError.value =
        err instanceof Error ? err.message : 'Não foi possível ativar as notificações.'
      return false
    } finally {
      isBusy.value = false
    }
  }

  async function disablePushNotifications() {
    pushError.value = ''
    pushMessage.value = ''
    isBusy.value = true
    try {
      const reg = await navigator.serviceWorker.getRegistration('/sw.js')
      const sub = await reg?.pushManager.getSubscription()
      const endpoint = sub?.endpoint || currentEndpoint.value

      if (sub) {
        await sub.unsubscribe()
      }

      if (endpoint && getAuthToken()) {
        await fetch('/api/push/unsubscribe', {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ endpoint }),
        }).catch(() => {})
      }

      currentEndpoint.value = ''
      isSubscribed.value = false
      pushMessage.value = 'Notificações desativadas neste aparelho.'
    } catch {
      pushError.value = 'Erro ao desativar notificações.'
    } finally {
      isBusy.value = false
    }
  }

  return {
    isSupported,
    needsIosInstall,
    isSubscribed,
    isBusy,
    pushMessage,
    pushError,
    syncPushStatus,
    enablePushNotifications,
    disablePushNotifications,
  }
}
