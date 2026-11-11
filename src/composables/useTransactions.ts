import { ref, computed } from 'vue'
import type { Transaction } from '../types/transaction'

const API_URL = '/api/transactions'

// Estado compartilhado
const transactions = ref<Transaction[]>([])
const isLoading = ref(false)
const error = ref<string | null>(null)
let isInitialized = false

async function fetchTransactions() {
  isLoading.value = true
  error.value = null
  try {
    const res = await fetch(API_URL)
    if (!res.ok) {
      throw new Error(`Erro na requisição: ${res.statusText}`)
    }
    const data = await res.json()
    transactions.value = data
  } catch (err: any) {
    console.error('Erro ao buscar transações do banco de dados:', err)
    error.value = err.message || 'Erro ao carregar dados'
  } finally {
    isLoading.value = false
  }
}

export function useTransactions() {
  if (!isInitialized) {
    isInitialized = true
    fetchTransactions()
  }

  const totalIncome = computed(() => {
    return transactions.value
      .filter((t) => t.type === 'receita')
      .reduce((acc, t) => acc + t.amount, 0)
  })

  const totalExpense = computed(() => {
    return transactions.value
      .filter((t) => t.type === 'despesa')
      .reduce((acc, t) => acc + t.amount, 0)
  })

  const balance = computed(() => {
    return totalIncome.value - totalExpense.value
  })

  async function addTransaction(data: Omit<Transaction, 'id'>) {
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!res.ok) {
        throw new Error(`Erro ao salvar: ${res.statusText}`)
      }

      const created: Transaction = await res.json()
      transactions.value.unshift(created)
      return created
    } catch (err: any) {
      console.error('Erro ao adicionar transação:', err)
      error.value = err.message || 'Erro ao salvar'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function removeTransaction(id: string) {
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        throw new Error(`Erro ao excluir: ${res.statusText}`)
      }

      transactions.value = transactions.value.filter((t) => t.id !== id)
    } catch (err: any) {
      console.error('Erro ao remover transação:', err)
      error.value = err.message || 'Erro ao excluir'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  async function clearAllTransactions() {
    isLoading.value = true
    error.value = null
    try {
      const res = await fetch(API_URL, {
        method: 'DELETE',
      })

      if (!res.ok) {
        throw new Error(`Erro ao limpar transações: ${res.statusText}`)
      }

      transactions.value = []
    } catch (err: any) {
      console.error('Erro ao limpar transações:', err)
      error.value = err.message || 'Erro ao limpar'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  return {
    transactions,
    isLoading,
    error,
    totalIncome,
    totalExpense,
    balance,
    fetchTransactions,
    addTransaction,
    removeTransaction,
    clearAllTransactions,
  }
}
