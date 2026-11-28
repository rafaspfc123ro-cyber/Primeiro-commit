<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Search,
  Trash2,
  Inbox,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Edit3,
  SlidersHorizontal,
} from 'lucide-vue-next'
import type { Transaction, TransactionType, TransactionCategory } from '../types/transaction'
import { CATEGORY_EMOJIS, CATEGORIES } from '../constants/categories'
import { formatCurrency, formatDate, exportTransactionsToCSV } from '../utils/formatters'
import { useTransactions } from '../composables/useTransactions'
import ConfirmModal from './ConfirmModal.vue'

const props = defineProps<{
  transactions: Transaction[]
  isPrivate?: boolean
  isLoading?: boolean
}>()

const emit = defineEmits<{
  (e: 'remove', id: string): void
}>()

const { openEditTransaction, dynamicCategories, categoryEmojisMap } = useTransactions()

const filterType = ref<'todas' | TransactionType>('todas')
const selectedCategory = ref<string>('todas')
const periodFilter = ref<'todas' | 'mes_atual' | 'ultimos_30'>('todas')
const searchQuery = ref('')
const transactionToDelete = ref<string | null>(null)

const filteredTransactions = computed(() => {
  const now = new Date()
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  return props.transactions.filter((item) => {
    // Filtro por tipo (receita / despesa)
    if (filterType.value !== 'todas' && item.type !== filterType.value) {
      return false
    }

    // Filtro por categoria
    if (selectedCategory.value !== 'todas' && item.category !== selectedCategory.value) {
      return false
    }

    // Filtro por período
    if (periodFilter.value === 'mes_atual') {
      if (!item.date || !item.date.startsWith(currentMonthKey)) return false
    } else if (periodFilter.value === 'ultimos_30') {
      if (!item.date || new Date(item.date) < thirtyDaysAgo) return false
    }

    // Busca textual
    if (searchQuery.value.trim() !== '') {
      const q = searchQuery.value.toLowerCase()
      const matchDesc = item.description.toLowerCase().includes(q)
      const matchCat = item.category.toLowerCase().includes(q)
      if (!matchDesc && !matchCat) return false
    }

    return true
  })
})

function requestDelete(id: string) {
  transactionToDelete.value = id
}

function confirmDelete() {
  if (transactionToDelete.value) {
    emit('remove', transactionToDelete.value)
    transactionToDelete.value = null
  }
}

function cancelDelete() {
  transactionToDelete.value = null
}

function handleEdit(item: Transaction) {
  openEditTransaction(item)
}
</script>

<template>
  <div class="mobile-list-container">
    <!-- List Controls: Header, Filters & Search -->
    <div class="list-controls-card">
      <div class="controls-top">
        <div class="section-title-wrap">
          <h3>Histórico de Lançamentos</h3>
          <span class="count-pill">{{ filteredTransactions.length }}</span>
        </div>

        <button
          type="button"
          class="export-mini-btn"
          title="Exportar CSV"
          @click="exportTransactionsToCSV(filteredTransactions)"
        >
          <Download :size="14" />
          <span>Exportar</span>
        </button>
      </div>

      <!-- Search Bar -->
      <div class="mobile-search-bar">
        <Search :size="16" class="search-icon" />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar compras ou categorias..."
          class="search-input"
        />
        <button
          v-if="searchQuery"
          class="clear-btn"
          @click="searchQuery = ''"
        >
          ✕
        </button>
      </div>

      <!-- Filter Pills (Tipo) -->
      <div class="filter-chips">
        <button
          class="filter-chip"
          :class="{ active: filterType === 'todas' }"
          @click="filterType = 'todas'"
        >
          Todas
        </button>
        <button
          class="filter-chip income"
          :class="{ active: filterType === 'receita' }"
          @click="filterType = 'receita'"
        >
          <ArrowUpRight :size="13" />
          Entradas
        </button>
        <button
          class="filter-chip expense"
          :class="{ active: filterType === 'despesa' }"
          @click="filterType = 'despesa'"
        >
          <ArrowDownRight :size="13" />
          Saídas
        </button>
      </div>

      <!-- Quick Period Chips -->
      <div class="period-chips">
        <button
          class="period-chip"
          :class="{ active: periodFilter === 'todas' }"
          @click="periodFilter = 'todas'"
        >
          Todo o Histórico
        </button>
        <button
          class="period-chip"
          :class="{ active: periodFilter === 'mes_atual' }"
          @click="periodFilter = 'mes_atual'"
        >
          Este Mês
        </button>
        <button
          class="period-chip"
          :class="{ active: periodFilter === 'ultimos_30' }"
          @click="periodFilter = 'ultimos_30'"
        >
          Últimos 30 Dias
        </button>
      </div>

      <!-- Categories Scrollable Chips -->
      <div class="categories-scroll-wrap">
        <button
          class="category-chip"
          :class="{ active: selectedCategory === 'todas' }"
          @click="selectedCategory = 'todas'"
        >
          ✨ Todas
        </button>
        <button
          v-for="cat in dynamicCategories"
          :key="cat.label"
          class="category-chip"
          :class="{ active: selectedCategory === cat.label }"
          @click="selectedCategory = cat.label"
        >
          <span>{{ cat.emoji }}</span>
          <span>{{ cat.label }}</span>
        </button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="loading-state">
      <div class="spinner"></div>
      <p>Carregando movimentações...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="filteredTransactions.length === 0" class="empty-state">
      <div class="empty-icon-wrap">
        <Inbox :size="32" />
      </div>
      <h4>Nenhuma movimentação encontrada</h4>
      <p>Ajuste os filtros de busca ou cadastre uma nova movimentação.</p>
    </div>

    <!-- Transaction List Items Estilo Nubank -->
    <div v-else class="transactions-feed">
      <div
        v-for="item in filteredTransactions"
        :key="item.id"
        class="transaction-row"
      >
        <!-- Category Avatar / Emoji -->
        <div class="item-avatar" :class="item.type">
          <span>{{ categoryEmojisMap[item.category] || '💸' }}</span>
        </div>

        <!-- Info -->
        <div class="item-details" @click="handleEdit(item)">
          <span class="item-title">{{ item.description }}</span>
          <div class="item-sub">
            <span class="category-tag">{{ item.category }}</span>
            <span class="dot-separator">•</span>
            <span class="item-date">{{ formatDate(item.date) }}</span>
          </div>
        </div>

        <!-- Amount and Actions -->
        <div class="item-right">
          <span class="item-amount" :class="item.type">
            {{ isPrivate ? '••••' : (item.type === 'receita' ? '+' : '-') + formatCurrency(item.amount) }}
          </span>
          <div class="item-actions">
            <button
              class="action-item-btn edit"
              title="Editar"
              @click.stop="handleEdit(item)"
            >
              <Edit3 :size="14" />
            </button>
            <button
              class="action-item-btn delete"
              title="Excluir"
              @click.stop="requestDelete(item.id)"
            >
              <Trash2 :size="14" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de Confirmação de Exclusão Moderno -->
    <ConfirmModal
      v-if="transactionToDelete"
      title="Excluir Lançamento?"
      message="Esta movimentação será removida permanentemente do seu histórico financeiro."
      confirm-text="Excluir"
      cancel-text="Cancelar"
      :is-danger="true"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>

<style scoped>
.mobile-list-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  width: 100%;
  min-width: 0;
}

.list-controls-card {
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 20px;
  padding: 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  box-shadow: var(--card-shadow);
  min-width: 0;
}

.controls-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.section-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
  flex: 1 1 160px;
}

.section-title-wrap h3 {
  font-size: clamp(0.95rem, 3.2vw, 1.08rem);
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.count-pill {
  background: var(--primary-subtle, rgba(130, 10, 209, 0.25));
  color: var(--color-primary-light, #c084fc);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.15rem 0.55rem;
  border-radius: 999px;
}

.export-mini-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--bg-surface-elevated, #242426);
  color: var(--text-primary, #ffffff);
  border: 1px solid var(--border-subtle, transparent);
  padding: 0.4rem 0.75rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  transition: all 0.2s;
}

.export-mini-btn:hover {
  background: var(--primary-subtle);
  border-color: var(--primary-border);
}

/* Search Bar */
.mobile-search-bar {
  background: var(--bg-surface-elevated, #242426);
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.05));
  border-radius: 14px;
  padding: 0.65rem 0.95rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.search-icon {
  color: var(--text-secondary, #8c8c8e);
  flex-shrink: 0;
}

.search-input {
  background: transparent;
  border: none;
  outline: none;
  font-size: 0.88rem;
  color: var(--text-primary, #ffffff);
  width: 100%;
}

.search-input::placeholder {
  color: var(--text-muted, #646468);
}

.clear-btn {
  color: var(--text-secondary, #8c8c8e);
  font-size: 0.75rem;
  padding: 0.2rem;
}

/* Filter Chips Estilo Nubank */
.filter-chips,
.period-chips,
.categories-scroll-wrap {
  max-width: 100%;
  min-width: 0;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.filter-chips::-webkit-scrollbar,
.period-chips::-webkit-scrollbar {
  display: none;
}

.filter-chips {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  overflow-x: auto;
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--bg-surface-elevated, #242426);
  color: var(--text-secondary, #8c8c8e);
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 600;
  white-space: nowrap;
  border: 1px solid var(--border-subtle, transparent);
  transition: all 0.2s;
}

.filter-chip:hover {
  background: var(--primary-subtle);
  color: var(--text-primary, #ffffff);
}

.filter-chip.active {
  background: var(--color-primary, #6366f1);
  color: #ffffff;
  box-shadow: 0 2px 10px var(--primary-glow, rgba(99, 102, 241, 0.4));
}

.filter-chip.income.active {
  background: #059669;
  color: #ffffff;
}

.filter-chip.expense.active {
  background: #e11d48;
  color: #ffffff;
}

/* Quick Period Chips */
.period-chips {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  overflow-x: auto;
}

.period-chip {
  background: transparent;
  color: #71717a;
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 0.3rem 0.65rem;
  border-radius: 8px;
  font-size: 0.72rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.2s;
}

.period-chip:hover {
  color: #d4d4d8;
  border-color: rgba(255, 255, 255, 0.2);
}

.period-chip.active {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.15));
  color: var(--color-primary-light, #a5b4fc);
  border-color: var(--primary-border, rgba(99, 102, 241, 0.4));
}

/* Categories Scrollable Bar */
.categories-scroll-wrap {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  overflow-x: auto;
  padding-bottom: 0.2rem;
}

.categories-scroll-wrap::-webkit-scrollbar {
  height: 4px;
}

.categories-scroll-wrap::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 999px;
}

.category-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  background: var(--bg-surface-elevated, #171719);
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.06));
  color: var(--text-secondary, #a1a1aa);
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.2s;
}

.category-chip:hover {
  background: var(--primary-subtle);
  color: var(--text-primary, #ffffff);
}

.category-chip.active {
  background: var(--primary-subtle);
  color: var(--text-primary, #ffffff);
  border-color: var(--color-primary-light, #818cf8);
}

/* Feed */
.transactions-feed {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.transaction-row {
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.05));
  border-radius: 18px;
  padding: 0.75rem 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  transition: transform 0.15s ease, background-color 0.2s ease;
  box-shadow: var(--card-shadow);
  min-width: 0;
}

.transaction-row:active {
  filter: brightness(1.06);
  transform: scale(0.985);
}

.item-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  flex-shrink: 0;
  background: var(--bg-surface-elevated, #242426);
}

@media (min-width: 400px) {
  .transaction-row {
    padding: 0.85rem 1rem;
    gap: 0.85rem;
  }

  .item-avatar {
    width: 44px;
    height: 44px;
    font-size: 1.35rem;
  }
}

.item-avatar.receita {
  background: rgba(16, 185, 129, 0.15);
}

.item-avatar.despesa {
  background: rgba(244, 63, 94, 0.15);
}

.item-details {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.item-title {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--text-primary, #ffffff);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-sub {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.72rem;
  color: var(--text-secondary, #8c8c8e);
}

.category-tag {
  color: var(--text-secondary, #a0a0a5);
  font-weight: 500;
}

.dot-separator {
  color: var(--text-muted, #555558);
}

.item-date {
  color: var(--text-secondary, #8c8c8e);
}

.item-right {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-shrink: 0;
}

.item-amount {
  font-size: 0.92rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  font-variant-numeric: tabular-nums;
}

.item-amount.receita {
  color: #34d399;
}

.item-amount.despesa {
  color: var(--text-primary, #ffffff);
}

.item-actions {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.action-item-btn {
  background: transparent;
  border: none;
  color: #8c8c8e;
  padding: 0.45rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.action-item-btn.edit:hover {
  color: var(--color-primary-light, #818cf8);
  background: var(--primary-subtle, rgba(99, 102, 241, 0.15));
}

.action-item-btn.delete:hover {
  color: #f43f5e;
  background: rgba(244, 63, 94, 0.15);
}

.delete-item-btn {
  color: #8c8c8e;
  padding: 0.45rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.delete-item-btn:hover {
  color: #f43f5e;
  background: rgba(244, 63, 94, 0.14);
}

/* Loading & Empty States */
.loading-state,
.empty-state {
  text-align: center;
  padding: 2.5rem 1.5rem;
  background: var(--card-tinted-bg, #1c1c1e);
  border-radius: 20px;
  border: 1px dashed var(--card-border, rgba(255, 255, 255, 0.08));
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid var(--primary-subtle, rgba(99, 102, 241, 0.2));
  border-top-color: var(--color-primary, #6366f1);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin: 0 auto 0.75rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p {
  font-size: 0.85rem;
  color: var(--text-secondary, #8c8c8e);
}

.empty-icon-wrap {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--bg-surface-elevated, #242426);
  color: var(--text-secondary, #8c8c8e);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
}

.empty-state h4 {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin-bottom: 0.35rem;
}

.empty-state p {
  font-size: 0.8rem;
  color: var(--text-secondary, #8c8c8e);
  max-width: 260px;
  margin: 0 auto;
}
</style>
