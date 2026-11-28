<script setup lang="ts">
import { computed } from 'vue'
import { BarChart3 } from 'lucide-vue-next'
import type { MonthSummary } from '../../types/transaction'
import { formatCurrency } from '../../utils/formatters'

const props = defineProps<{
  trend: MonthSummary[]
  selectedMonth: string
}>()

const emit = defineEmits<{
  (e: 'selectMonth', monthKey: string): void
}>()

const maxBarValue = computed(() => {
  let max = 1
  props.trend.forEach((m) => {
    if (m.income > max) max = m.income
    if (m.expense > max) max = m.expense
  })
  return max
})

function formatCompactValue(val: number): string {
  if (!val || val === 0) return '0'
  if (val >= 1000000) {
    return `${(val / 1000000).toFixed(1).replace('.0', '')}M`
  }
  if (val >= 1000) {
    return `${(val / 1000).toFixed(1).replace('.0', '')}k`
  }
  return Math.round(val).toString()
}
</script>

<template>
  <div class="section-card">
    <div class="section-card-header">
      <div class="section-title-wrap">
        <div class="header-icon-badge">
          <BarChart3 :size="18" />
        </div>
        <div>
          <h4>Evolução Mês a Mês</h4>
          <p>Valores de entradas e saídas nas colunas</p>
        </div>
      </div>

      <!-- Legenda do gráfico -->
      <div class="chart-legend">
        <span class="legend-item"><span class="legend-dot income"></span> Rec.</span>
        <span class="legend-item"><span class="legend-dot expense"></span> Desp.</span>
      </div>
    </div>

    <!-- Gráfico de Colunas Interativo com Valores Exibidos -->
    <div class="bar-chart-container">
      <div
        v-for="m in trend"
        :key="m.monthKey"
        class="chart-column-group"
        :class="{ 'is-selected': m.monthKey === selectedMonth }"
        role="button"
        tabindex="0"
        :aria-label="`Mês ${m.monthName}: Receitas ${formatCurrency(m.income)}, Despesas ${formatCurrency(m.expense)}`"
        @click="emit('selectMonth', m.monthKey)"
        @keydown.enter="emit('selectMonth', m.monthKey)"
      >
        <!-- Barras lado a lado com rótulos numéricos -->
        <div class="bars-pair">
          <!-- Coluna Receita -->
          <div class="bar-column">
            <span
              v-if="m.income > 0"
              class="bar-val-label income"
              :title="`Receitas: ${formatCurrency(m.income)}`"
            >
              {{ formatCompactValue(m.income) }}
            </span>
            <span v-else class="bar-val-label zero">-</span>

            <div class="bar-track">
              <div
                class="bar-fill income"
                :style="{ height: `${maxBarValue > 0 ? (m.income / maxBarValue) * 100 : 0}%` }"
                :title="`Receitas: ${formatCurrency(m.income)}`"
              ></div>
            </div>
          </div>

          <!-- Coluna Despesa -->
          <div class="bar-column">
            <span
              v-if="m.expense > 0"
              class="bar-val-label expense"
              :title="`Despesas: ${formatCurrency(m.expense)}`"
            >
              {{ formatCompactValue(m.expense) }}
            </span>
            <span v-else class="bar-val-label zero">-</span>

            <div class="bar-track">
              <div
                class="bar-fill expense"
                :style="{ height: `${maxBarValue > 0 ? (m.expense / maxBarValue) * 100 : 0}%` }"
                :title="`Despesas: ${formatCurrency(m.expense)}`"
              ></div>
            </div>
          </div>
        </div>

        <!-- Rótulo do Mês -->
        <span class="col-label">{{ m.monthShort }}</span>

        <!-- Indicador de Saldo Líquido -->
        <span
          class="col-balance-dot"
          :class="m.balance >= 0 ? 'dot-pos' : 'dot-neg'"
          :title="`Saldo: ${formatCurrency(m.balance)}`"
        ></span>
      </div>
    </div>

    <div class="chart-tip">
      <span>💡 Valores em <strong>k</strong> (milhares). Toque na coluna para detalhar o mês.</span>
    </div>
  </div>
</template>

<style scoped>
.section-card {
  width: 100%;
  min-width: 0;
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 20px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-shadow: var(--card-shadow);
}

.section-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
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

.chart-legend {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.68rem;
  color: var(--text-secondary, #a1a1aa);
  font-weight: 600;
}

.legend-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.legend-dot.income {
  background: #10b981;
}

.legend-dot.expense {
  background: #f43f5e;
}

.bar-chart-container {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  width: 100%;
  min-width: 0;
  height: 165px;
  padding: 0.5rem 0.1rem 0;
  gap: 2px;
  border-bottom: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.06));
}

.chart-column-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  cursor: pointer;
  padding: 0.35rem 2px;
  border-radius: 10px;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
  flex: 1 1 0;
  min-width: 0;
}

.chart-column-group:hover,
.chart-column-group.is-selected {
  background: var(--primary-subtle, rgba(255, 255, 255, 0.05));
}

.chart-column-group.is-selected .col-label {
  color: var(--color-primary-light, #818cf8);
  font-weight: 800;
}

.bars-pair {
  display: flex;
  align-items: flex-end;
  gap: 3px;
  height: 115px;
  width: 100%;
  justify-content: center;
  min-width: 0;
}

.bar-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  height: 100%;
  flex: 1;
  min-width: 0;
  max-width: 24px;
  gap: 3px;
}

.bar-val-label {
  font-size: clamp(0.5rem, 1.8vw, 0.66rem);
  font-weight: 700;
  line-height: 1;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.bar-val-label.income {
  color: #34d399;
}

.bar-val-label.expense {
  color: #fb7185;
}

.bar-val-label.zero {
  color: #52525b;
}

.bar-track {
  width: clamp(6px, 2.2vw, 14px);
  height: 90px;
  display: flex;
  align-items: flex-end;
  border-radius: 4px 4px 0 0;
  background: var(--bg-row-subtle, rgba(255, 255, 255, 0.03));
}

.bar-fill {
  width: 100%;
  min-height: 3px;
  border-radius: 4px 4px 0 0;
  transition: height 0.3s ease;
}

.bar-fill.income {
  background: linear-gradient(180deg, #34d399 0%, #059669 100%);
}

.bar-fill.expense {
  background: linear-gradient(180deg, #fb7185 0%, #e11d48 100%);
}

.col-label {
  font-size: clamp(0.6rem, 2vw, 0.74rem);
  color: var(--text-secondary, #71717a);
  font-weight: 600;
  transition: color 0.2s;
  white-space: nowrap;
}

.col-balance-dot {
  width: 4px;
  height: 4px;
  border-radius: 50%;
}

.col-balance-dot.dot-pos {
  background: #34d399;
}

.col-balance-dot.dot-neg {
  background: #fb7185;
}

.chart-tip {
  font-size: 0.7rem;
  color: #71717a;
  text-align: center;
}
</style>

