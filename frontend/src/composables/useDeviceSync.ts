import { ref } from 'vue'
import { useTransactions } from './useTransactions'
import { useNotes } from './useNotes'
import { useTheme } from './useTheme'
import { getAuthToken, getAuthHeaders } from './useAuth'

const STORAGE_SYNC_CODE_KEY = 'financontrol_sync_code'

const syncCode = ref<string>(localStorage.getItem(STORAGE_SYNC_CODE_KEY) || '')
const isSyncModalOpen = ref(false)
const isSyncBusy = ref(false)
const syncStatusMsg = ref('')
const syncErrorMsg = ref('')
let syncInitDone = false

export function useDeviceSync() {
  const { refreshAllData, transactions, budgets, dynamicCategories, connectedWallets } =
    useTransactions()
  const { fetchNotes, notes } = useNotes()
  const { syncThemeFromApi, currentMode, currentScaleId } = useTheme()

  function saveLocalSyncCode(code: string) {
    syncCode.value = code
    try {
      localStorage.setItem(STORAGE_SYNC_CODE_KEY, code)
    } catch {
      // ignore
    }
  }

  async function reloadEverything() {
    await Promise.all([refreshAllData(), fetchNotes(), syncThemeFromApi()])
  }

  async function ensureLinkedProfile(customCode?: string) {
    isSyncBusy.value = true
    syncErrorMsg.value = ''
    syncStatusMsg.value = ''
    try {
      const deviceName = /iphone|ipad|android/i.test(navigator.userAgent) ? 'Celular' : 'PC / Navegador'
      const res = await fetch('/api/sync/link', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          syncCode: customCode || syncCode.value || undefined,
          deviceName,
        }),
      })
      if (!res.ok) throw new Error('Falha ao vincular dispositivo no servidor')
      const data = await res.json()
      if (data.syncCode) {
        saveLocalSyncCode(data.syncCode)
        syncStatusMsg.value = `Código ${data.syncCode} vinculado e sincronizado!`
      }
      return data.syncCode as string
    } catch (err: any) {
      syncErrorMsg.value = err.message || 'Servidor indisponível no momento'
      return syncCode.value
    } finally {
      isSyncBusy.value = false
    }
  }

  async function joinWithSyncCode(inputCode: string) {
    const clean = inputCode.trim().toUpperCase()
    if (!clean) {
      syncErrorMsg.value = 'Digite o código de vínculo exibido no seu PC ou outro aparelho.'
      return false
    }

    isSyncBusy.value = true
    syncErrorMsg.value = ''
    syncStatusMsg.value = ''
    try {
      const res = await fetch(`/api/sync/profile/${encodeURIComponent(clean)}`, {
        headers: getAuthHeaders(),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Código de vínculo não encontrado neste servidor.')
      }
      const data = await res.json()
      if (data.snapshot) {
        await fetch('/api/sync/import', {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ snapshot: data.snapshot, mode: 'merge' }),
        })
      }
      saveLocalSyncCode(clean)
      await fetch('/api/settings', {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ syncCode: clean }),
      }).catch(() => {})
      await reloadEverything()
      syncStatusMsg.value = `Celular e PC vinculados no código ${clean}!`
      return true
    } catch (err: any) {
      syncErrorMsg.value = err.message || 'Erro ao vincular com o código informado.'
      return false
    } finally {
      isSyncBusy.value = false
    }
  }

  async function downloadBackupJson() {
    isSyncBusy.value = true
    syncErrorMsg.value = ''
    syncStatusMsg.value = ''
    try {
      let snapshot: any
      try {
        const res = await fetch('/api/sync/export', {
          headers: getAuthHeaders(),
        })
        if (!res.ok) throw new Error('offline')
        snapshot = await res.json()
      } catch {
        // Fallback: exporta estado local completo mesmo se servidor estiver offline
        snapshot = {
          version: 1,
          exportedAt: new Date().toISOString(),
          syncCode: syncCode.value || null,
          transactions: transactions.value,
          budgets: Object.entries(budgets.value).map(([category, amount]) => ({
            category,
            amount,
          })),
          categories: dynamicCategories.value,
          wallets: connectedWallets.value,
          notes: notes.value,
          settings: {
            themeMode: currentMode.value,
            themeScale: currentScaleId.value,
            syncCode: syncCode.value || '',
          },
        }
      }

      const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const today = new Date().toISOString().slice(0, 10)
      a.href = url
      a.download = `financontrol-backup-${today}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      syncStatusMsg.value = 'Backup completo baixado com sucesso!'
    } catch (err: any) {
      syncErrorMsg.value = err.message || 'Não foi possível gerar o backup.'
    } finally {
      isSyncBusy.value = false
    }
  }

  async function restoreBackupFile(file: File, mode: 'merge' | 'replace' = 'merge') {
    isSyncBusy.value = true
    syncErrorMsg.value = ''
    syncStatusMsg.value = ''
    try {
      const text = await file.text()
      const parsed = JSON.parse(text)
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.transactions)) {
        throw new Error('Arquivo inválido. Selecione um backup .json gerado pelo FinanControl.')
      }

      const res = await fetch('/api/sync/import', {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ snapshot: parsed, mode }),
      })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error || 'Falha ao restaurar backup no banco de dados.')
      }

      if (parsed.syncCode) {
        saveLocalSyncCode(parsed.syncCode)
      }
      await reloadEverything()
      syncStatusMsg.value = `Histórico restaurado (${parsed.transactions.length} movimentações)!`
      return true
    } catch (err: any) {
      syncErrorMsg.value = err.message || 'Erro ao ler o arquivo de backup.'
      return false
    } finally {
      isSyncBusy.value = false
    }
  }

  async function initDeviceSync() {
    if (syncInitDone || !getAuthToken()) return
    syncInitDone = true

    try {
      // Verifica se veio via QR Code com ?sync=FC-XXXX-XXXX
      const params = new URLSearchParams(window.location.search)
      const urlSync = params.get('sync')
      if (urlSync && urlSync.trim()) {
        await joinWithSyncCode(urlSync)
        params.delete('sync')
        const newQuery = params.toString()
        const cleanUrl = `${window.location.pathname}${newQuery ? '?' + newQuery : ''}${window.location.hash}`
        window.history.replaceState({}, '', cleanUrl)
        return
      }

      // Caso contrário, sincroniza código salvo no banco
      const res = await fetch('/api/settings', {
        headers: getAuthHeaders(),
      })
      if (res.ok) {
        const settings = await res.json()
        if (settings.syncCode) {
          saveLocalSyncCode(settings.syncCode)
        } else if (!syncCode.value) {
          await ensureLinkedProfile()
        }
      }
    } catch {
      // ignore offline
    }
  }

  return {
    syncCode,
    isSyncModalOpen,
    isSyncBusy,
    syncStatusMsg,
    syncErrorMsg,
    initDeviceSync,
    ensureLinkedProfile,
    joinWithSyncCode,
    downloadBackupJson,
    restoreBackupFile,
    reloadEverything,
  }
}
