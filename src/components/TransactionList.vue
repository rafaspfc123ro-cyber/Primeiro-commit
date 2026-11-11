<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  ArrowUpRight,
  ArrowDownRight,
  Search,
  Calendar,
  Trash2,
  Inbox,
  History,
  Download,
} from 'lucide-vue-next'
import type { Transaction, TransactionType } from '../types/transaction'
import { formatCurrency, formatDate, exportTransactionsToCSV } from '../utils/formatters'

const props = defineProps<{
  transactions: Transaction[]
}>()

const emit = defineEmits<{
  (e: 'remove', id: string): void
}>()

const filterType = ref<'todas' | TransactionType>('todas')
const searchQuery = ref('')

const filteredTransactions = computed(() => {
  return props.transactions.filter((item) => {
    // Filtro por tipo
    if (filterType.value !== 'todas' && item.type !== filterType.value) {
      return false
    }

    // Filtro por busca (descrição ou categoria)
    if (searchQuery.value.trim() !== '') {
      const q = searchQuery.value.toLowerCase()
      const matchDesc = item.description.toLowerCase().includes(q)
      const matchCat = item.category.toLowerCase().includes(q)
      if (!matchDesc && !matchCat) return false
    }

    return true
  })
})

function handleDelete(id: string) {
  if (confirm('Tem certeza que deseja remover este lançamento?')) {
    emit('remove', id)
  }
}

function handleExportCSV() {
  if (props.transactions.length === 0) {
    alert('Nenhuma transação para exportar!')
    return
  }
  exportTransactionsToCSV(props.transactions)
}
</script>

<template>
  <div class="list-card">
    <!-- Cabeçalho da Lista -->
    <div class="list-header">
      <div class="title-area">
        <div class="header-icon-badge">
          <History :size="20" />
        </div>
        <div>
          <div class="title-with-badge">
            <h3 class="list-title">Histórico de Transações</h3>
            <span class="count-badge">{{ filteredTransactions.length }}</span>
          </div>
          <span class="subtitle">Acompanhe todos os seus registros detalhados</span>
        </div>
      </div>

      <!-- Ações do Cabeçalho: Exportar + Filtros -->
      <div class="header-actions">
        <button
          type="button"
          class="export-btn"
          title="Exportar dados para planilha Excel / CSV"
          @click="handleExportCSV"
        >
          <Download :size="15" />
          <span>CSV</span>
        </button>

        <div class="filter-pills">
          <button
            type="button"
            :class="{ active: filterType === 'todas' }"
            @click="filterType = 'todas'"
          >
            Todas
          </button>
          <button
            type="button"
            :class="{ active: filterType === 'receita' }"
            @click="filterType = 'receita'"
          >
            Receitas
          </button>
          <button
            type="button"
            :class="{ active: filterType === 'despesa' }"
            @click="filterType = 'despesa'"
          >
            Despesas
          </button>
        </div>
      </div>
    </div>

    <!-- Campo de Busca Moderno com Ícone -->
    <div class="search-container">
      <Search :size="17" class="search-icon" />
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Buscar por descrição ou categoria..."
      />
      <button
        v-if="searchQuery"
        class="clear-search-btn"
        title="Limpar pesquisa"
        @click="searchQuery = ''"
      >
        ✕
      </button>
    </div>

    <!-- Lista de Itens com Transição Fluida -->
    <div v-if="filteredTransactions.length === 0" class="empty-state">
      <div class="empty-icon-wrap">
        <Inbox :size="36" />
      </div>
      <h4>Nenhuma transação encontrada</h4>
      <p>Cadastre uma nova receita ou despesa no formulário ao lado para começar.</p>
    </div>

    <TransitionGroup
      v-else
      name="tx-item"
      tag="ul"
      class="transactions-list"
    >
      <li
        v-for="item in filteredTransactions"
        :key="item.id"
        class="transaction-item"
        :class="item.type"
      >
        <div class="item-left">
          <div class="item-icon-wrapper" :class="item.type">
            <component
              :is="item.type === 'receita' ? ArrowUpRight : ArrowDownRight"
              :size="18"
              :stroke-width="2.4"
            />
          </div>

          <div class="item-info">
            <span class="item-description">{{ item.description }}</span>
            <div class="item-details">
              <span class="category-pill">{{ item.category }}</span>
              <span class="item-date">
                <Calendar :size="12" class="date-icon" />
                {{ formatDate(item.date) }}
              </span>
            </div>
          </div>
        </div>

        <div class="item-right">
          <div class="amount-container">
            <span class="item-amount" :class="item.type">
              {{ item.type === 'receita' ? '+' : '-' }} {{ formatCurrency(item.amount) }}
            </span>
          </div>

          <button
            class="delete-btn"
            title="Remover transação"
            @click="handleDelete(item.id)"
          >
            <Trash2 :size="16" />
          </button>
        </div>
      </li>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.list-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 1.6rem;
  box-shadow: 0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(15, 23, 42, 0.02);
  border: 1px solid rgba(226, 232, 240, 0.8);
}

.list-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  margin-bottom: 1.25rem;
}

.title-area {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.header-icon-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
  color: #334155;
}

.title-with-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.list-title {
  font-size: 1.15rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.01em;
  margin: 0;
}

.count-badge {
  background: #e0e7ff;
  color: #4338ca;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.15rem 0.55rem;
  border-radius: 9999px;
}

.subtitle {
  font-size: 0.78rem;
  color: #64748b;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.export-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  color: #475569;
  padding: 0.45rem 0.75rem;
  border-radius: 9px;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.export-btn:hover {
  background: #f1f5f9;
  color: #0f172a;
  border-color: #94a3b8;
}

.filter-pills {
  display: flex;
  gap: 0.25rem;
  background: #f1f5f9;
  padding: 0.25rem;
  border-radius: 10px;
}

.filter-pills button {
  background: transparent;
  border: none;
  padding: 0.4rem 0.85rem;
  border-radius: 8px;
  font-size: 0.82rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.filter-pills button:hover:not(.active) {
  color: #1e293b;
}

.filter-pills button.active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

/* Campo de busca moderno */
.search-container {
  position: relative;
  display: flex;
  align-items: center;
  margin-bottom: 1.25rem;
}

.search-icon {
  position: absolute;
  left: 0.85rem;
  color: #94a3b8;
  pointer-events: none;
}

.search-container input {
  width: 100%;
  padding: 0.72rem 2.2rem 0.72rem 2.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 11px;
  font-size: 0.9rem;
  color: #0f172a;
  outline: none;
  transition: all 0.2s ease;
  box-sizing: border-box;
  background: #f8fafc;
}

.search-container input:focus {
  background: #ffffff;
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
}

.clear-search-btn {
  position: absolute;
  right: 0.75rem;
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.85rem;
  padding: 0.2rem;
}

.clear-search-btn:hover {
  color: #475569;
}

/* Lista de Itens */
.transactions-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-height: 520px;
  overflow-y: auto;
  padding-right: 0.25rem;
}

.transaction-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.9rem 1.1rem;
  border-radius: 12px;
  border: 1px solid #f1f5f9;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.transaction-item:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
  transform: translateX(2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.item-left {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.item-icon-wrapper {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
}

.transaction-item:hover .item-icon-wrapper {
  transform: scale(1.08);
}

.item-icon-wrapper.receita {
  background: #ecfdf5;
  color: #059669;
}

.item-icon-wrapper.despesa {
  background: #fff1f2;
  color: #e11d48;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.item-description {
  font-size: 0.95rem;
  font-weight: 600;
  color: #0f172a;
}

.item-details {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.category-pill {
  font-size: 0.73rem;
  padding: 0.18rem 0.55rem;
  background: #f1f5f9;
  color: #475569;
  border-radius: 9999px;
  font-weight: 500;
  border: 1px solid #e2e8f0;
}

.item-date {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.75rem;
  color: #94a3b8;
}

.date-icon {
  color: #94a3b8;
}

.item-right {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.amount-container {
  text-align: right;
}

.item-amount {
  font-size: 1.05rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;
}

.item-amount.receita {
  color: #059669;
}

.item-amount.despesa {
  color: #e11d48;
}

.delete-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  padding: 0.45rem;
  color: #94a3b8;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.delete-btn:hover {
  color: #e11d48;
  background: #fee2e2;
  transform: scale(1.1);
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 3.5rem 1.5rem;
  border: 2px dashed #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
  margin: 1rem 0;
}

.empty-icon-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  background: #e2e8f0;
  color: #64748b;
  border-radius: 50%;
  margin-bottom: 1rem;
}

.empty-state h4 {
  font-size: 1.05rem;
  font-weight: 600;
  color: #334155;
  margin-bottom: 0.35rem;
}

.empty-state p {
  font-size: 0.85rem;
  color: #94a3b8;
  max-width: 320px;
  margin: 0 auto;
}

/* ========================================================
   ANIMAÇÕES MODERNAS DE TRANSIÇÃO (ENTRADA / SAÍDA / MOVIMENTO)
   ======================================================== */
.tx-item-move {
  transition: all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.tx-item-enter-active {
  transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.tx-item-leave-active {
  transition: all 0.35s cubic-bezier(0.4, 0, 1, 1);
  position: absolute;
  width: calc(100% - 0.25rem);
}

.tx-item-enter-from {
  opacity: 0;
  transform: translateY(-20px) scale(0.96);
  background: #e0f2fe !important;
}

.tx-item-leave-to {
  opacity: 0;
  transform: translateX(40px) scale(0.95);
}
</style>
