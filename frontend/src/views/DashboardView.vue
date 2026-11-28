<script setup lang="ts">
import { Receipt, Edit3 } from 'lucide-vue-next'
import { useTransactions } from '../composables/useTransactions'
import { formatCurrency, formatDate, exportMonthReportToCSV } from '../utils/formatters'
import { CATEGORY_EMOJIS } from '../constants/categories'
import MonthSelector from '../components/dashboard/MonthSelector.vue'
import DashboardKPIs from '../components/dashboard/DashboardKPIs.vue'
import MonthlyTrendChart from '../components/dashboard/MonthlyTrendChart.vue'
import CategoryDistribution from '../components/dashboard/CategoryDistribution.vue'

const {
  selectedMonth,
  selectedMonthSummary,
  previousMonthSummary,
  monthlyTrend,
  selectedMonthTransactions,
  categoryEmojisMap,
  navigateMonth,
  setMonth,
  isMovementsModalOpen,
  openEditTransaction,
} = useTransactions()

function handleExportReport() {
  exportMonthReportToCSV(selectedMonthSummary.value, selectedMonthTransactions.value)
}
</script>

<template>
  <div class="dashboard-container">
    <!-- Seletor de Mês e Ação de Exportação -->
    <MonthSelector
      :month-name="selectedMonthSummary.monthName"
      :can-export="selectedMonthTransactions.length > 0"
      @navigate="navigateMonth"
      @export="handleExportReport"
    />

    <!-- KPIs Executivos, Saldo, Poupança e Média Diária -->
    <DashboardKPIs
      :summary="selectedMonthSummary"
      :previous-summary="previousMonthSummary"
    />

    <!-- Grade Responsiva para Gráficos e Distribuição (1 coluna no mobile, 2 colunas no tablet/desktop) -->
    <div class="dashboard-charts-grid">
      <!-- Gráfico Comparativo Mês a Mês -->
      <MonthlyTrendChart
        :trend="monthlyTrend"
        :selected-month="selectedMonth"
        @select-month="setMonth"
      />

      <!-- Distribuição por Categorias de Gastos -->
      <CategoryDistribution
        :summary="selectedMonthSummary"
      />
    </div>

    <!-- Últimas Transações do Mês Selecionado -->
    <div class="section-card">
      <div class="section-card-header">
        <div class="section-title-wrap">
          <div class="header-icon-badge">
            <Receipt :size="18" />
          </div>
          <div>
            <h4>Movimentações do Mês</h4>
            <p>{{ selectedMonthTransactions.length }} lançamentos registrados</p>
          </div>
        </div>

        <button
          type="button"
          class="view-all-btn"
          @click="isMovementsModalOpen = true"
        >
          Ver Todas
        </button>
      </div>

      <div v-if="selectedMonthTransactions.length === 0" class="empty-mini">
        <span>Nenhum lançamento registrado em {{ selectedMonthSummary.monthName }}.</span>
      </div>

      <div v-else class="recent-list">
        <div
          v-for="t in selectedMonthTransactions.slice(0, 5)"
          :key="t.id"
          class="recent-row"
          @click="openEditTransaction(t)"
        >
          <div class="recent-avatar" :class="t.type">
            <span>{{ categoryEmojisMap[t.category] || '💸' }}</span>
          </div>
          <div class="recent-details">
            <span class="recent-title">{{ t.description }}</span>
            <span class="recent-date">{{ formatDate(t.date) }} • {{ t.category }}</span>
          </div>
          <div class="recent-right">
            <span class="recent-val" :class="t.type">
              {{ t.type === 'receita' ? '+' : '-' }}{{ formatCurrency(t.amount) }}
            </span>
            <button
              type="button"
              class="quick-edit-icon"
              title="Editar este lançamento"
              @click.stop="openEditTransaction(t)"
            >
              <Edit3 :size="13" />
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard-container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-bottom: 2.5rem;
  width: 100%;
  min-width: 0;
}

.dashboard-charts-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  width: 100%;
  min-width: 0;
}

.section-card {
  width: 100%;
  min-width: 0;
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 20px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  box-shadow: var(--card-shadow);
}

.section-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.section-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
  flex: 1;
}

.header-icon-badge {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.15));
  color: var(--color-primary-light, #818cf8);
  display: flex;
  align-items: center;
  justify-content: center;
}

.section-title-wrap h4 {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

.section-title-wrap p {
  font-size: 0.72rem;
  color: var(--text-secondary, #8e8e93);
  margin: 0;
}

.view-all-btn {
  background: transparent;
  border: none;
  color: var(--color-primary-light, #818cf8);
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 0.2s;
}

.view-all-btn:hover {
  text-decoration: underline;
  opacity: 0.85;
}

.empty-mini {
  padding: 1.5rem 1rem;
  text-align: center;
  color: var(--text-secondary, #71717a);
  font-size: 0.8rem;
  background: var(--bg-row-subtle, rgba(255, 255, 255, 0.02));
  border-radius: 12px;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.recent-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 0.6rem;
  border-radius: 12px;
  transition: background 0.15s;
  cursor: pointer;
}

.recent-row:hover {
  background: var(--bg-row-subtle, rgba(255, 255, 255, 0.04));
}

.recent-avatar {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  flex-shrink: 0;
}

.recent-avatar.receita {
  background: rgba(16, 185, 129, 0.15);
}

.recent-avatar.despesa {
  background: rgba(244, 63, 94, 0.15);
}

.recent-details {
  display: flex;
  flex-direction: column;
  flex: 1;
  overflow: hidden;
}

.recent-title {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-primary, #ffffff);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recent-date {
  font-size: 0.7rem;
  color: var(--text-secondary, #71717a);
}

.recent-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.recent-val {
  font-size: 0.84rem;
  font-weight: 700;
  white-space: nowrap;
}

.recent-val.receita {
  color: #34d399;
}

.recent-val.despesa {
  color: #fb7185;
}

.quick-edit-icon {
  background: transparent;
  border: none;
  color: #71717a;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.quick-edit-icon:hover {
  color: var(--color-primary-light, #a5b4fc);
  background: var(--primary-subtle, rgba(99, 102, 241, 0.15));
}
</style>
