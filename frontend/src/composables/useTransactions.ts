import { ref, computed } from 'vue'
import type {
  Transaction,
  CategoryBudget,
  CategoryBudgetSummary,
  TransactionCategory,
  MonthSummary,
  MobileWallet,
} from '../types/transaction'
import { CATEGORIES, type CategoryInfo } from '../constants/categories'
import { formatMonthYear, formatShortMonth } from '../utils/formatters'
import {
  getActiveUserStorageScope,
  getAuthToken,
  getAuthHeaders,
  handleUnauthorized,
} from './useAuth'

const API_TRANSACTIONS = '/api/transactions'
const API_BUDGETS = '/api/budgets'
const API_CATEGORIES = '/api/categories'
const API_WALLET = '/api/wallet'

const STORAGE_TRANSACTIONS_KEY = 'financontrol_transactions_cache'
const STORAGE_BUDGETS_KEY = 'financontrol_budgets_cache'
const STORAGE_CATEGORIES_KEY = 'financontrol_categories_cache'
const STORAGE_WALLET_KEY = 'financontrol_wallet_cache'
const STORAGE_PENDING_SYNC_KEY = 'financontrol_pending_sync_v1'

interface PendingSyncOp {
  opId: string
  kind: 'add-tx' | 'update-tx' | 'delete-tx' | 'clear-tx'
  targetId?: string
  payload?: Omit<Transaction, 'id'>
}

// Obter mês atual em formato YYYY-MM
function getCurrentYearMonth(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

// Estado global compartilhado
const transactions = ref<Transaction[]>([])
const budgets = ref<Record<string, number>>({})
const dynamicCategories = ref<CategoryInfo[]>([...CATEGORIES])
const connectedWallets = ref<MobileWallet[]>([])
const pendingSyncQueue = ref<PendingSyncOp[]>([])
const isBackendOnline = ref(true)
const lastSyncAt = ref<string | null>(null)
const isLoading = ref(false)
const error = ref<string | null>(null)
let isInitialized = false
let isFlushingQueue = false

// Mês selecionado no Dashboard (padrão: mês atual)
const selectedMonth = ref<string>(getCurrentYearMonth())

// Estado global de modais
const isAddModalOpen = ref(false)
const isQrModalOpen = ref(false)
const isBudgetModalOpen = ref(false)
const isMovementsModalOpen = ref(false)
const isWalletModalOpen = ref(false)
const isNewGoalModalOpen = ref(false)
const transactionToEdit = ref<Transaction | null>(null)

function openNewTransaction() {
  transactionToEdit.value = null
  isAddModalOpen.value = true
}

function openEditTransaction(item: Transaction) {
  transactionToEdit.value = item
  isAddModalOpen.value = true
}

function closeTransactionModal() {
  transactionToEdit.value = null
  isAddModalOpen.value = false
}

function scopedKey(baseKey: string): string {
  const scope = getActiveUserStorageScope()
  if (!scope) return ''
  return `${baseKey}_${scope}`
}

function loadLocalCache() {
  transactions.value = []
  budgets.value = {}
  dynamicCategories.value = [...CATEGORIES]
  connectedWallets.value = []
  pendingSyncQueue.value = []

  const txKey = scopedKey(STORAGE_TRANSACTIONS_KEY)
  if (!txKey) return

  try {
    const cachedTrans = localStorage.getItem(txKey)
    if (cachedTrans) {
      transactions.value = JSON.parse(cachedTrans)
    }
    const cachedBudgets = localStorage.getItem(scopedKey(STORAGE_BUDGETS_KEY))
    if (cachedBudgets) {
      budgets.value = JSON.parse(cachedBudgets)
    }
    const cachedCats = localStorage.getItem(scopedKey(STORAGE_CATEGORIES_KEY))
    if (cachedCats) {
      dynamicCategories.value = JSON.parse(cachedCats)
    }
    const cachedWallets = localStorage.getItem(scopedKey(STORAGE_WALLET_KEY))
    if (cachedWallets) {
      connectedWallets.value = JSON.parse(cachedWallets)
    }
    const cachedQueue = localStorage.getItem(scopedKey(STORAGE_PENDING_SYNC_KEY))
    if (cachedQueue) {
      pendingSyncQueue.value = JSON.parse(cachedQueue)
    }
  } catch (e) {
    // Ignore localStorage issues
  }

  // Orçado inicia zerado até o usuário definir suas metas
  if (Object.keys(budgets.value).length === 0) {
    budgets.value = {}
  }
}

function saveLocalCache() {
  const txKey = scopedKey(STORAGE_TRANSACTIONS_KEY)
  if (!txKey) return

  try {
    localStorage.setItem(txKey, JSON.stringify(transactions.value))
    localStorage.setItem(scopedKey(STORAGE_BUDGETS_KEY), JSON.stringify(budgets.value))
    localStorage.setItem(scopedKey(STORAGE_CATEGORIES_KEY), JSON.stringify(dynamicCategories.value))
    localStorage.setItem(scopedKey(STORAGE_WALLET_KEY), JSON.stringify(connectedWallets.value))
    localStorage.setItem(scopedKey(STORAGE_PENDING_SYNC_KEY), JSON.stringify(pendingSyncQueue.value))
  } catch (e) {
    // Ignore localStorage issues
  }
}

function enqueuePendingOp(op: Omit<PendingSyncOp, 'opId'>) {
  pendingSyncQueue.value.push({
    opId: crypto.randomUUID(),
    ...op,
  })
  saveLocalCache()
}

async function flushPendingSync() {
  if (!getAuthToken() || isFlushingQueue || pendingSyncQueue.value.length === 0) return
  isFlushingQueue = true
  try {
    const remaining: PendingSyncOp[] = []
    let stoppedOnNetworkError = false

    for (let i = 0; i < pendingSyncQueue.value.length; i++) {
      const op = pendingSyncQueue.value[i]!
      if (stoppedOnNetworkError) {
        remaining.push(op)
        continue
      }

      try {
        if (op.kind === 'add-tx' && op.payload) {
          const res = await fetch(API_TRANSACTIONS, {
            method: 'POST',
            headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify(op.payload),
          })
          if (res.status === 401) {
            handleUnauthorized()
            return
          }
          if (!res.ok) throw new Error('API error')
        } else if (op.kind === 'update-tx' && op.targetId && op.payload) {
          const res = await fetch(`${API_TRANSACTIONS}/${op.targetId}`, {
            method: 'PUT',
            headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
            body: JSON.stringify(op.payload),
          })
          if (res.status === 401) {
            handleUnauthorized()
            return
          }
          if (!res.ok && res.status !== 404) throw new Error('API error')
        } else if (op.kind === 'delete-tx' && op.targetId) {
          const res = await fetch(`${API_TRANSACTIONS}/${op.targetId}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
          })
          if (res.status === 401) {
            handleUnauthorized()
            return
          }
          if (!res.ok && res.status !== 404) throw new Error('API error')
        } else if (op.kind === 'clear-tx') {
          const res = await fetch(API_TRANSACTIONS, {
            method: 'DELETE',
            headers: getAuthHeaders(),
          })
          if (res.status === 401) {
            handleUnauthorized()
            return
          }
          if (!res.ok) throw new Error('API error')
        }
        isBackendOnline.value = true
      } catch {
        stoppedOnNetworkError = true
        isBackendOnline.value = false
        remaining.push(op)
      }
    }

    pendingSyncQueue.value = remaining
    saveLocalCache()
  } finally {
    isFlushingQueue = false
  }
}

async function fetchTransactions() {
  if (!getAuthToken()) return
  try {
    await flushPendingSync()
    if (!getAuthToken()) return
    const res = await fetch(API_TRANSACTIONS, {
      headers: getAuthHeaders(),
    })
    if (res.status === 401) {
      handleUnauthorized()
      return
    }
    if (!res.ok) throw new Error(`Erro na requisição: ${res.statusText}`)
    const data: Transaction[] = await res.json()
    isBackendOnline.value = true
    lastSyncAt.value = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

    // Só substitui a lista local quando não há fila offline pendente
    if (pendingSyncQueue.value.length === 0) {
      transactions.value = data
      saveLocalCache()
    }
  } catch (err: any) {
    isBackendOnline.value = false
    console.warn('Backend indisponível ao buscar transações, usando cache local:', err.message)
    loadLocalCache()
  }
}

async function fetchCategories() {
  if (!getAuthToken()) return
  try {
    const res = await fetch(API_CATEGORIES, {
      headers: getAuthHeaders(),
    })
    if (res.status === 401) {
      handleUnauthorized()
      return
    }
    if (!res.ok) throw new Error(`Erro: ${res.statusText}`)
    const data: CategoryInfo[] = await res.json()
    if (Array.isArray(data) && data.length > 0) {
      dynamicCategories.value = data
      saveLocalCache()
    }
  } catch (err: any) {
    console.warn('Backend indisponível ao buscar categorias, mantendo cache:', err.message)
  }
}

async function fetchWallets() {
  if (!getAuthToken()) return
  try {
    const res = await fetch(API_WALLET, {
      headers: getAuthHeaders(),
    })
    if (res.status === 401) {
      handleUnauthorized()
      return
    }
    if (!res.ok) throw new Error(`Erro: ${res.statusText}`)
    const data: MobileWallet[] = await res.json()
    if (Array.isArray(data)) {
      connectedWallets.value = data
      saveLocalCache()
    }
  } catch (err: any) {
    console.warn('Backend indisponível ao buscar carteiras móveis:', err.message)
  }
}

async function fetchBudgets() {
  if (!getAuthToken()) return
  try {
    const res = await fetch(API_BUDGETS, {
      headers: getAuthHeaders(),
    })
    if (res.status === 401) {
      handleUnauthorized()
      return
    }
    if (!res.ok) throw new Error(`Erro ao buscar orçamentos: ${res.statusText}`)
    const data: CategoryBudget[] = await res.json()
    const map: Record<string, number> = {}
    
    dynamicCategories.value
      .filter((c) => c.defaultType === 'despesa')
      .forEach((c) => {
        map[c.label] = 0
      })

    data.forEach((b) => {
      map[b.category] = Number(b.amount)
    })
    budgets.value = map
    saveLocalCache()
  } catch (err: any) {
    console.warn('Backend indisponível ao buscar orçamentos, mantendo zerado/cache:', err.message)
  }
}

// Sincronização periódica suave em segundo plano para refletir novos gastos (Apple Pay / atalhos)
let autoSyncTimer: ReturnType<typeof setInterval> | null = null

async function refreshAllData() {
  if (!getAuthToken()) {
    loadLocalCache()
    isLoading.value = false
    error.value = null
    return
  }
  await Promise.all([
    fetchCategories(),
    fetchTransactions(),
    fetchBudgets(),
    fetchWallets(),
  ])
}

function reloadForActiveUser() {
  isLoading.value = false
  error.value = null
  loadLocalCache()
  if (getAuthToken()) {
    refreshAllData()
  }
}

function setupAutoSync() {
  if (typeof window === 'undefined') return

  // Recarrega dados silenciosamente quando o usuário volta para a aba do navegador
  window.addEventListener('focus', () => {
    refreshAllData()
  })

  window.addEventListener('online', () => {
    refreshAllData()
  })

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      refreshAllData()
    }
  })

  // Polling inteligente: sincroniza PC e celular a cada 6 segundos se a aba estiver visível
  if (!autoSyncTimer) {
    autoSyncTimer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        fetchTransactions()
        fetchBudgets()
        fetchCategories()
        fetchWallets()
      }
    }, 6000)
  }
}

async function initData() {
  if (isInitialized) return
  isInitialized = true
  loadLocalCache()
  setupAutoSync()
  isLoading.value = true
  error.value = null
  try {
    await refreshAllData()
  } finally {
    isLoading.value = false
  }
}

export function useTransactions() {
  initData()

  // Totais financeiros gerais conforme regra do usuário:
  // - Salário: soma das receitas exceto Investimentos
  // - Investimento: soma dos lançamentos na categoria Investimentos
  // - Receita: Salário abatido do Investimento (quando entra investimento, abate da receita)
  // - Gasto no orçamento: soma das despesas sem contar Investimentos
  // - Gasto Geral: Gasto no orçamento + Investimento
  // - Sobra (conta): Receita menos Gasto no orçamento
  const totalSalary = computed(() => {
    return transactions.value
      .filter((t) => t.type === 'receita' && t.category !== 'Investimentos')
      .reduce((acc, t) => acc + t.amount, 0)
  })

  const totalInvestment = computed(() => {
    return transactions.value
      .filter((t) => t.category === 'Investimentos')
      .reduce((acc, t) => acc + t.amount, 0)
  })

  const totalIncome = computed(() => {
    return totalSalary.value - totalInvestment.value
  })

  const budgetExpense = computed(() => {
    return transactions.value
      .filter((t) => t.type === 'despesa' && t.category !== 'Investimentos')
      .reduce((acc, t) => acc + t.amount, 0)
  })

  const totalGeneralExpense = computed(() => {
    return budgetExpense.value + totalInvestment.value
  })

  // Mantém totalExpense apontando para o gasto no orçamento (sem contar investimento)
  const totalExpense = budgetExpense

  const balance = computed(() => {
    return totalIncome.value - budgetExpense.value
  })

  // Total geral orçado (soma das metas das categorias de despesas ativas)
  const totalBudget = computed(() => {
    return expenseCategories.value.reduce((acc, cat) => {
      const val = budgets.value[cat.label] ?? 0
      return acc + (Number(val) || 0)
    }, 0)
  })

  // Saldo restante do orçamento geral (Orçado - Gasto no orçamento)
  const budgetRemaining = computed(() => {
    return totalBudget.value - budgetExpense.value
  })

  const isTotalOverBudget = computed(() => {
    return totalBudget.value > 0 && budgetExpense.value > totalBudget.value
  })

  // Gastos agrupados por categoria
  const expensesByCategory = computed(() => {
    const map: Record<string, number> = {}
    for (const t of transactions.value) {
      if (t.type === 'despesa') {
        map[t.category] = (map[t.category] || 0) + t.amount
      }
    }
    return map
  })

  // Categorias dinâmicas ativas
  const expenseCategories = computed(() => {
    return dynamicCategories.value.filter((c) => c.defaultType === 'despesa')
  })

  const categoryEmojisMap = computed<Record<string, string>>(() => {
    const map: Record<string, string> = {}
    dynamicCategories.value.forEach((c) => {
      map[c.label] = c.emoji
    })
    return map
  })

  // Resumo detalhado por categoria (Orçado vs Gasto com abatimento e formatação condicional)
  const categoryBudgetsSummary = computed<CategoryBudgetSummary[]>(() => {
    return expenseCategories.value.map((catInfo) => {
      const budget = budgets.value[catInfo.label] ?? 0
      const spent = expensesByCategory.value[catInfo.label] ?? 0
      const remaining = budget - spent
      const percentage = budget > 0 ? (spent / budget) * 100 : 0
      const isOverBudget = spent > budget

      return {
        category: catInfo.label,
        emoji: catInfo.emoji,
        color: catInfo.color,
        budget,
        spent,
        remaining,
        percentage,
        isOverBudget,
      }
    })
  })

  // --- MÓDULO DASHBOARD & VISÃO MÊS A MÊS ---

  // Lista de todos os meses disponíveis no histórico
  const availableMonths = computed(() => {
    const set = new Set<string>()
    set.add(getCurrentYearMonth())
    transactions.value.forEach((t) => {
      if (t.date && t.date.length >= 7) {
        set.add(t.date.slice(0, 7))
      }
    })
    return Array.from(set).sort().reverse() // Ordenado do mais recente para o mais antigo
  })

  // Função auxiliar para calcular resumo de um mês qualquer (YYYY-MM)
  function getSummaryForMonth(ym: string): MonthSummary {
    const monthTrans = transactions.value.filter((t) => t.date && t.date.startsWith(ym))

    const salaryIncome = monthTrans
      .filter((t) => t.type === 'receita' && t.category !== 'Investimentos')
      .reduce((acc, t) => acc + t.amount, 0)

    const investment = monthTrans
      .filter((t) => t.category === 'Investimentos')
      .reduce((acc, t) => acc + t.amount, 0)

    const income = salaryIncome - investment

    const expense = monthTrans
      .filter((t) => t.type === 'despesa' && t.category !== 'Investimentos')
      .reduce((acc, t) => acc + t.amount, 0)

    const generalExpense = expense + investment

    const bal = income - expense
    const savingsRate = income > 0 ? Math.max(0, (bal / income) * 100) : 0

    // Detalhamento de categorias de despesa do mês
    const catMap: Record<string, number> = {}
    monthTrans.forEach((t) => {
      if (t.type === 'despesa' && t.category !== 'Investimentos') {
        catMap[t.category] = (catMap[t.category] || 0) + t.amount
      }
    })

    const categoryBreakdown = expenseCategories.value.map((catInfo) => {
      const amt = catMap[catInfo.label] || 0
      const pct = expense > 0 ? (amt / expense) * 100 : 0
      return {
        category: catInfo.label,
        emoji: catInfo.emoji,
        color: catInfo.color,
        amount: amt,
        percentage: pct,
      }
    }).filter((c) => c.amount > 0).sort((a, b) => b.amount - a.amount)

    // Cálculo da média diária de gastos
    const [yStr, mStr] = ym.split('-')
    const y = parseInt(yStr || '0', 10)
    const m = parseInt(mStr || '0', 10)
    const daysInMonth = y && m ? new Date(y, m, 0).getDate() : 30
    const now = new Date()
    const isCurrentMonth = now.getFullYear() === y && now.getMonth() + 1 === m
    const daysPassed = isCurrentMonth ? Math.max(1, now.getDate()) : daysInMonth
    const dailyAverageExpense = daysPassed > 0 ? expense / daysPassed : 0

    // Maior despesa única do mês
    const expensesList = monthTrans.filter((t) => t.type === 'despesa')
    let maxSingleExpense: {
      description: string
      amount: number
      category: TransactionCategory
    } | null = null
    if (expensesList.length > 0) {
      const top = [...expensesList].sort((a, b) => b.amount - a.amount)[0]
      if (top) {
        maxSingleExpense = {
          description: top.description,
          amount: top.amount,
          category: top.category,
        }
      }
    }

    return {
      monthKey: ym,
      monthName: formatMonthYear(ym),
      monthShort: formatShortMonth(ym),
      income,
      salaryIncome,
      investment,
      expense,
      generalExpense,
      balance: bal,
      budget: totalBudget.value,
      savingsRate,
      dailyAverageExpense,
      maxSingleExpense,
      categoryBreakdown,
    }
  }

  // Resumo do mês selecionado
  const selectedMonthSummary = computed<MonthSummary>(() => {
    return getSummaryForMonth(selectedMonth.value)
  })

  // Resumo do mês anterior ao selecionado (para cálculo comparativo)
  const previousMonthSummary = computed<MonthSummary>(() => {
    const parts = (selectedMonth.value || '').split('-').map(Number)
    const year = parts[0] ?? new Date().getFullYear()
    const month = parts[1] ?? (new Date().getMonth() + 1)
    const prevDate = new Date(year, month - 2, 1)
    const prevYm = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`
    return getSummaryForMonth(prevYm)
  })

  // Evolução mês a mês dos últimos 6 meses (ordenado cronologicamente para exibição no gráfico)
  const monthlyTrend = computed<MonthSummary[]>(() => {
    const trend: MonthSummary[] = []
    const now = new Date()
    
    // Gerar os últimos 6 meses até o mês atual
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
      trend.push(getSummaryForMonth(ym))
    }

    return trend
  })

  // Transações do mês selecionado
  const selectedMonthTransactions = computed(() => {
    return transactions.value.filter((t) => t.date && t.date.startsWith(selectedMonth.value))
  })

  // Navegar mês (próximo ou anterior)
  function navigateMonth(direction: 'prev' | 'next') {
    const parts = (selectedMonth.value || '').split('-').map(Number)
    const year = parts[0] ?? new Date().getFullYear()
    const month = parts[1] ?? (new Date().getMonth() + 1)
    const newDate = direction === 'prev' 
      ? new Date(year, month - 2, 1)
      : new Date(year, month, 1)
    
    selectedMonth.value = `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, '0')}`
  }

  function setMonth(ym: string) {
    selectedMonth.value = ym
  }

  // Ações de Transação
  async function addTransaction(data: Omit<Transaction, 'id'>) {
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(API_TRANSACTIONS, {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(data),
      })

      if (res.status === 401) {
        handleUnauthorized()
        throw new Error('Sessão expirada. Faça login novamente.')
      }

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}))
        throw new Error(errJson.error || `Erro do servidor: ${res.statusText}`)
      }

      const created: Transaction = await res.json()
      isBackendOnline.value = true
      lastSyncAt.value = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

      transactions.value = [created, ...transactions.value].sort((a, b) => {
        return new Date(b.date).getTime() - new Date(a.date).getTime()
      })
      saveLocalCache()
      return created
    } catch (err: any) {
      isBackendOnline.value = false
      console.error('Erro ao adicionar transação na API, enfileirando para sync:', err)
      const fallbackItem: Transaction = {
        id: crypto.randomUUID(),
        ...data,
      }
      transactions.value = [fallbackItem, ...transactions.value].sort((a, b) => {
        return new Date(b.date).getTime() - new Date(a.date).getTime()
      })
      enqueuePendingOp({ kind: 'add-tx', payload: data })
      return fallbackItem
    } finally {
      isLoading.value = false
    }
  }

  async function updateTransaction(id: string, data: Omit<Transaction, 'id'>) {
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(`${API_TRANSACTIONS}/${id}`, {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(data),
      })

      if (res.status === 401) {
        handleUnauthorized()
        throw new Error('Sessão expirada. Faça login novamente.')
      }

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}))
        throw new Error(errJson.error || `Erro do servidor: ${res.statusText}`)
      }

      const updated: Transaction = await res.json()
      const index = transactions.value.findIndex((t) => t.id === id)
      if (index !== -1) {
        transactions.value[index] = updated
        transactions.value = [...transactions.value].sort((a, b) => {
          return new Date(b.date).getTime() - new Date(a.date).getTime()
        })
      }
      saveLocalCache()
      return updated
    } catch (err: any) {
      isBackendOnline.value = false
      console.warn('Erro ao atualizar no backend, enfileirando localmente:', err)
      const index = transactions.value.findIndex((t) => t.id === id)
      if (index !== -1) {
        const updated: Transaction = { id, ...data }
        transactions.value[index] = updated
        transactions.value = [...transactions.value].sort((a, b) => {
          return new Date(b.date).getTime() - new Date(a.date).getTime()
        })
        enqueuePendingOp({ kind: 'update-tx', targetId: id, payload: data })
        return updated
      }
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function removeTransaction(id: string) {
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(`${API_TRANSACTIONS}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      })
      if (res.status === 401) {
        handleUnauthorized()
        return
      }
      if (!res.ok && res.status !== 404) throw new Error('Falha ao excluir no servidor')
      isBackendOnline.value = true
    } catch (err: any) {
      isBackendOnline.value = false
      console.warn('Erro ao remover no backend, enfileirando localmente:', err)
      enqueuePendingOp({ kind: 'delete-tx', targetId: id })
    } finally {
      transactions.value = transactions.value.filter((t) => t.id !== id)
      saveLocalCache()
      isLoading.value = false
    }
  }

  async function clearAllTransactions() {
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(API_TRANSACTIONS, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      })
      if (res.status === 401) {
        handleUnauthorized()
        return
      }
      if (!res.ok) throw new Error('Falha ao limpar no servidor')
      pendingSyncQueue.value = []
      isBackendOnline.value = true
    } catch (err: any) {
      isBackendOnline.value = false
      console.warn('Erro ao limpar no backend, enfileirando localmente:', err)
      enqueuePendingOp({ kind: 'clear-tx' })
    } finally {
      transactions.value = []
      saveLocalCache()
      isLoading.value = false
    }
  }

  // Ações de Orçamento
  async function updateCategoryBudget(category: TransactionCategory, amount: number) {
    budgets.value = {
      ...budgets.value,
      [category]: amount,
    }
    saveLocalCache()

    try {
      await fetch(`${API_BUDGETS}/${encodeURIComponent(category)}`, {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ amount }),
      })
    } catch (err: any) {
      console.warn('Backend indisponível ao salvar orçamento, salvo localmente:', err)
    }
  }

  async function updateMultipleBudgets(newBudgets: { category: TransactionCategory; amount: number }[]) {
    const updatedMap = { ...budgets.value }
    newBudgets.forEach((b) => {
      updatedMap[b.category] = b.amount
    })
    budgets.value = updatedMap
    saveLocalCache()

    try {
      await fetch(API_BUDGETS, {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ budgets: newBudgets }),
      })
    } catch (err: any) {
      console.warn('Backend indisponível ao salvar lote de orçamentos, salvo localmente:', err)
    }
  }

  // Criar nova meta / categoria dinamicamente
  async function addCategoryAndBudget(data: {
    label: string
    emoji?: string
    defaultBudget: number
    color?: string
    defaultType?: 'receita' | 'despesa'
  }) {
    const cleanLabel = data.label.trim()
    const cleanEmoji = (data.emoji && data.emoji.trim()) || '🎯'
    const budget = Number(data.defaultBudget) || 0
    const color = data.color || '#6366f1'
    const defaultType = data.defaultType || 'despesa'

    const newCat: CategoryInfo = {
      label: cleanLabel,
      emoji: cleanEmoji,
      defaultType,
      defaultBudget: budget,
      color,
    }

    const existingIdx = dynamicCategories.value.findIndex(
      (c) => c.label.toLowerCase() === cleanLabel.toLowerCase()
    )
    if (existingIdx !== -1) {
      dynamicCategories.value[existingIdx] = newCat
    } else {
      dynamicCategories.value.push(newCat)
    }

    if (defaultType === 'despesa') {
      budgets.value = {
        ...budgets.value,
        [cleanLabel]: budget,
      }
    }

    saveLocalCache()

    try {
      await fetch(API_CATEGORIES, {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newCat),
      })
    } catch (err: any) {
      console.warn('Backend offline ao cadastrar meta/categoria, salvo localmente:', err)
    }

    return newCat
  }

  // Atualizar meta / categoria existente
  async function updateCategoryAndBudget(
    oldLabel: string,
    data: {
      label: string
      emoji?: string
      defaultBudget: number
      color?: string
    }
  ) {
    const cleanLabel = data.label.trim()
    const cleanEmoji = (data.emoji && data.emoji.trim()) || '🎯'
    const budget = Number(data.defaultBudget) || 0
    const color = data.color || '#6366f1'

    // 1. Atualizar dynamicCategories
    const idx = dynamicCategories.value.findIndex(
      (c) => c.label.toLowerCase() === oldLabel.toLowerCase()
    )
    if (idx !== -1 && dynamicCategories.value[idx]) {
      const existing = dynamicCategories.value[idx]
      dynamicCategories.value[idx] = {
        label: cleanLabel,
        emoji: cleanEmoji,
        defaultType: existing.defaultType,
        defaultBudget: budget,
        color,
      }
    }

    // 2. Atualizar mapa de orçamentos
    const newBudgets = { ...budgets.value }
    delete newBudgets[oldLabel]
    newBudgets[cleanLabel] = budget
    budgets.value = newBudgets

    // 3. Atualizar transações vinculadas se o nome mudou
    if (cleanLabel !== oldLabel) {
      transactions.value = transactions.value.map((t) => {
        if (t.category === oldLabel) {
          return { ...t, category: cleanLabel }
        }
        return t
      })
    }

    saveLocalCache()

    // 4. Persistir no backend
    try {
      await fetch(`${API_CATEGORIES}/${encodeURIComponent(oldLabel)}`, {
        method: 'PUT',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          label: cleanLabel,
          emoji: cleanEmoji,
          defaultBudget: budget,
          color,
        }),
      })
    } catch (err: any) {
      console.warn('Backend indisponível ao atualizar meta, salvo localmente:', err)
    }
  }

  // Excluir meta / categoria
  async function deleteCategoryAndBudget(label: string) {
    // 1. Remover de dynamicCategories
    dynamicCategories.value = dynamicCategories.value.filter(
      (c) => c.label.toLowerCase() !== label.toLowerCase()
    )

    // 2. Remover do mapa de orçamentos
    const newBudgets = { ...budgets.value }
    delete newBudgets[label]
    budgets.value = newBudgets

    // 3. Atualizar transações vinculadas para 'Outros'
    transactions.value = transactions.value.map((t) => {
      if (t.category === label) {
        return { ...t, category: 'Outros' }
      }
      return t
    })

    saveLocalCache()

    // 4. Excluir no backend
    try {
      await fetch(`${API_CATEGORIES}/${encodeURIComponent(label)}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      })
    } catch (err: any) {
      console.warn('Backend indisponível ao excluir meta, excluído localmente:', err)
    }
  }

  // Ações da Carteira Digital do Celular
  async function linkMobileWallet(data: Partial<MobileWallet>) {
    const newWallet: MobileWallet = {
      id: data.id || 'wal_' + crypto.randomUUID().slice(0, 8),
      walletName: data.walletName || 'Carteira do Celular',
      walletType: data.walletType || 'google_pay',
      cardLastDigits: data.cardLastDigits || '8842',
      holderName: data.holderName || 'Usuário',
      balance: Number(data.balance) || 0,
      isConnected: true,
      linkedAt: new Date().toISOString(),
    }

    connectedWallets.value = [newWallet, ...connectedWallets.value.filter((w) => w.id !== newWallet.id)]
    saveLocalCache()

    try {
      const res = await fetch(API_WALLET, {
        method: 'POST',
        headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify(newWallet),
      })
      if (res.ok) {
        const saved: MobileWallet = await res.json()
        connectedWallets.value = [
          saved,
          ...connectedWallets.value.filter((w) => w.id !== newWallet.id && w.id !== saved.id),
        ]
        saveLocalCache()
        return saved
      }
    } catch (err: any) {
      console.warn('Backend indisponível ao vincular carteira, salvo localmente:', err)
    }

    return newWallet
  }

  async function unlinkMobileWallet(id: string) {
    connectedWallets.value = connectedWallets.value.filter((w) => w.id !== id)
    saveLocalCache()

    try {
      await fetch(`${API_WALLET}/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      })
    } catch (err: any) {
      console.warn('Backend indisponível ao desvincular carteira:', err)
    }
  }

  return {
    transactions,
    budgets,
    dynamicCategories,
    expenseCategories,
    categoryEmojisMap,
    connectedWallets,
    isLoading,
    isBackendOnline,
    pendingSyncCount: computed(() => pendingSyncQueue.value.length),
    lastSyncAt,
    error,
    totalSalary,
    totalInvestment,
    budgetExpense,
    totalGeneralExpense,
    totalIncome,
    totalExpense,
    balance,
    totalBudget,
    budgetRemaining,
    isTotalOverBudget,
    categoryBudgetsSummary,
    selectedMonth,
    availableMonths,
    selectedMonthSummary,
    previousMonthSummary,
    monthlyTrend,
    selectedMonthTransactions,
    isAddModalOpen,
    isQrModalOpen,
    isBudgetModalOpen,
    isMovementsModalOpen,
    isWalletModalOpen,
    isNewGoalModalOpen,
    transactionToEdit,
    openNewTransaction,
    openEditTransaction,
    closeTransactionModal,
    navigateMonth,
    setMonth,
    fetchTransactions,
    fetchBudgets,
    fetchCategories,
    fetchWallets,
    refreshAllData,
    reloadForActiveUser,
    addCategoryAndBudget,
    updateCategoryAndBudget,
    deleteCategoryAndBudget,
    linkMobileWallet,
    unlinkMobileWallet,
    addTransaction,
    updateTransaction,
    removeTransaction,
    clearAllTransactions,
    updateCategoryBudget,
    updateMultipleBudgets,
  }
}
