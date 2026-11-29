import { ref, computed } from 'vue'
import { getAuthToken, getAuthHeaders, handleUnauthorized } from './useAuth'
import { getCurrentPushEndpoint } from './usePushNotifications'
import { formatCurrency } from '../utils/formatters'

export type JointEntryKind = 'deposit' | 'withdraw'
export type JointBucketTarget = 'free' | 'locked'

export interface JointInvestmentEntry {
  id: string
  kind?: JointEntryKind
  withdrawTarget?: JointBucketTarget
  amount: number
  freeAmount: number // +30% na entrada, -valor na saída do Saldo Livre
  lockedAmount: number // +70% na entrada, -valor na saída do Saldo Não Mexer
  description: string
  date: string
  createdBy?: string
  createdAt: string
}

const JOINT_STORAGE_KEY = 'financontrol_joint_account_v1'

const entries = ref<JointInvestmentEntry[]>(loadEntries())
const isJointModalOpen = ref(false)
const liveNotificationText = ref('')
let liveToastTimer: ReturnType<typeof setTimeout> | null = null
let jointPollTimer: ReturnType<typeof setInterval> | null = null
let hasLoadedOnce = false

function loadEntries(): JointInvestmentEntry[] {
  try {
    const raw = localStorage.getItem(JOINT_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveEntries(list: JointInvestmentEntry[]) {
  try {
    localStorage.setItem(JOINT_STORAGE_KEY, JSON.stringify(list))
  } catch {
    // ignore storage errors
  }
}

function showLiveToast(text: string) {
  liveNotificationText.value = text
  if (liveToastTimer) clearTimeout(liveToastTimer)
  liveToastTimer = setTimeout(() => {
    liveNotificationText.value = ''
  }, 6000)
}

/**
 * Arredonda para 2 casas decimais evitando imprecisão de ponto flutuante
 * e garante que freeAmount + lockedAmount === amount.
 */
export function splitJointAmount(total: number): { freeAmount: number; lockedAmount: number } {
  const safeTotal = Number.isFinite(total) && total > 0 ? Math.round(total * 100) / 100 : 0
  const freeAmount = Math.round(safeTotal * 0.3 * 100) / 100
  const lockedAmount = Math.round((safeTotal - freeAmount) * 100) / 100
  return { freeAmount, lockedAmount }
}

export function useJointAccount() {
  const freeBalance = computed(() =>
    Math.round(entries.value.reduce((acc, item) => acc + item.freeAmount, 0) * 100) / 100
  )

  const lockedBalance = computed(() =>
    Math.round(entries.value.reduce((acc, item) => acc + item.lockedAmount, 0) * 100) / 100
  )

  const totalGeneral = computed(
    () => Math.round((freeBalance.value + lockedBalance.value) * 100) / 100
  )

  async function fetchJointEntries() {
    if (!getAuthToken()) return
    try {
      const res = await fetch('/api/joint', {
        headers: getAuthHeaders(),
      })
      if (res.status === 401) {
        handleUnauthorized()
        return
      }
      if (res.ok) {
        const nextList: JointInvestmentEntry[] = await res.json()
        if (hasLoadedOnce && nextList.length > 0) {
          const prevIds = new Set(entries.value.map((e) => e.id))
          const newest = nextList.find((e) => !prevIds.has(e.id))
          if (newest) {
            const actor = newest.createdBy || 'Outro usuário'
            const actionLabel = newest.kind === 'withdraw' ? 'retirou' : 'lançou'
            showLiveToast(
              `${actor} ${actionLabel} ${formatCurrency(newest.amount)} na Conta Conjunta`
            )
          }
        }
        hasLoadedOnce = true
        entries.value = nextList
        saveEntries(entries.value)
      }
    } catch {
      // mantém cache local se offline
    }
  }

  function startJointPolling() {
    if (jointPollTimer || typeof window === 'undefined') return
    jointPollTimer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        fetchJointEntries()
      }
    }, 6000)
  }

  function stopJointPolling() {
    if (jointPollTimer) {
      clearInterval(jointPollTimer)
      jointPollTimer = null
    }
  }

  async function addInvestment(
    amount: number,
    description: string,
    date: string,
    createdBy?: string
  ) {
    const { freeAmount, lockedAmount } = splitJointAmount(amount)
    if (freeAmount + lockedAmount <= 0) return

    const cleanDesc = description.trim() || 'Aporte Conta Conjunta'
    const cleanDate = date || new Date().toISOString().slice(0, 10)

    if (getAuthToken()) {
      try {
        const res = await fetch('/api/joint', {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            kind: 'deposit',
            amount: Math.round(amount * 100) / 100,
            description: cleanDesc,
            date: cleanDate,
            excludeEndpoint: getCurrentPushEndpoint() || undefined,
          }),
        })
        if (res.status === 401) {
          handleUnauthorized()
          return
        }
        if (res.ok) {
          const created: JointInvestmentEntry = await res.json()
          entries.value = [created, ...entries.value]
          saveEntries(entries.value)
          return
        }
      } catch {
        // fallback local se offline
      }
    }

    const entry: JointInvestmentEntry = {
      id: `joint-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind: 'deposit',
      amount: Math.round(amount * 100) / 100,
      freeAmount,
      lockedAmount,
      description: cleanDesc,
      date: cleanDate,
      createdBy: createdBy?.trim() || 'Usuário',
      createdAt: new Date().toISOString(),
    }

    entries.value = [entry, ...entries.value]
    saveEntries(entries.value)
  }

  async function withdrawFromJoint(
    amount: number,
    target: JointBucketTarget,
    description: string,
    date: string,
    createdBy?: string
  ): Promise<{ ok: boolean; error?: string }> {
    const cleanAmount = Number.isFinite(amount) && amount > 0 ? Math.round(amount * 100) / 100 : 0
    if (cleanAmount <= 0) {
      return { ok: false, error: 'Informe um valor maior que zero.' }
    }

    const available = target === 'free' ? freeBalance.value : lockedBalance.value
    if (cleanAmount > available) {
      const label = target === 'free' ? 'Saldo Livre' : 'Saldo Não Mexer'
      return { ok: false, error: `Valor excede o disponível no ${label}.` }
    }

    const cleanDesc =
      description.trim() ||
      (target === 'free' ? 'Saída do Saldo Livre' : 'Saída do Saldo Não Mexer')
    const cleanDate = date || new Date().toISOString().slice(0, 10)

    if (getAuthToken()) {
      try {
        const res = await fetch('/api/joint', {
          method: 'POST',
          headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            kind: 'withdraw',
            withdrawTarget: target,
            amount: cleanAmount,
            description: cleanDesc,
            date: cleanDate,
            excludeEndpoint: getCurrentPushEndpoint() || undefined,
          }),
        })
        if (res.status === 401) {
          handleUnauthorized()
          return { ok: false, error: 'Sessão expirada.' }
        }
        const data = await res.json().catch(() => ({}))
        if (!res.ok) {
          return { ok: false, error: data.error || 'Erro ao registrar saída.' }
        }
        entries.value = [data, ...entries.value]
        saveEntries(entries.value)
        return { ok: true }
      } catch {
        // fallback local se offline
      }
    }

    const entry: JointInvestmentEntry = {
      id: `joint-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind: 'withdraw',
      withdrawTarget: target,
      amount: cleanAmount,
      freeAmount: target === 'free' ? -cleanAmount : 0,
      lockedAmount: target === 'locked' ? -cleanAmount : 0,
      description: cleanDesc,
      date: cleanDate,
      createdBy: createdBy?.trim() || 'Usuário',
      createdAt: new Date().toISOString(),
    }

    entries.value = [entry, ...entries.value]
    saveEntries(entries.value)
    return { ok: true }
  }

  async function removeInvestment(id: string) {
    if (getAuthToken()) {
      try {
        const res = await fetch(`/api/joint/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: getAuthHeaders(),
        })
        if (res.status === 401) {
          handleUnauthorized()
          return
        }
        if (!res.ok && res.status !== 404) {
          return
        }
      } catch {
        // fallback local se offline
      }
    }

    entries.value = entries.value.filter((item) => item.id !== id)
    saveEntries(entries.value)
  }

  function openJointModal() {
    isJointModalOpen.value = true
  }

  function closeJointModal() {
    isJointModalOpen.value = false
  }

  return {
    entries,
    freeBalance,
    lockedBalance,
    totalGeneral,
    isJointModalOpen,
    liveNotificationText,
    fetchJointEntries,
    startJointPolling,
    stopJointPolling,
    addInvestment,
    withdrawFromJoint,
    removeInvestment,
    openJointModal,
    closeJointModal,
  }
}
