<script setup lang="ts">
import { computed } from 'vue'
import {
  ArrowUpRight,
  ArrowDownRight,
  PiggyBank,
  CalendarDays,
  Flame,
} from 'lucide-vue-next'
import type { MonthSummary } from '../../types/transaction'
import { formatCurrency } from '../../utils/formatters'

const props = defineProps<{
  summary: MonthSummary
  previousSummary: MonthSummary
  isPrivate?: boolean
}>()

const incomeDelta = computed(() => {
  const current = props.summary.income
  const prev = props.previousSummary.income
  if (prev === 0) return null
  return ((current - prev) / prev) * 100
})

const expenseDelta = computed(() => {
  const current = props.summary.expense
  const prev = props.previousSummary.expense
  if (prev === 0) return null
  return ((current - prev) / prev) * 100
})

const savingsStatus = computed(() => {
  const rate = props.summary.savingsRate
  if (rate >= 30) return { label: 'Excelente', class: 'status-pill-green' }
  if (rate >= 15) return { label: 'Saudável', class: 'status-pill-blue' }
  if (rate > 0) return { label: 'Atenção', class: 'status-pill-yellow' }
  return { label: 'Déficit', class: 'status-pill-red' }
})
</script>

<template>
  <div class="kpis-section">
    <!-- Grid Principal de Entradas e Saídas -->
    <div class="metrics-grid">
      <!-- Card Receitas -->
      <div class="metric-card">
        <div class="metric-top">
          <div class="icon-bubble income">
            <ArrowUpRight :size="16" />
          </div>
          <span class="metric-title">Receita (Salário)</span>
        </div>
        <div class="metric-main">
          <span class="metric-value">
            {{ isPrivate ? '••••' : formatCurrency(summary.income) }}
          </span>
          <div
            v-if="(summary.investment ?? 0) > 0"
            class="delta-badge neutral"
          >
            <span>Abatido {{ formatCurrency(summary.investment || 0) }} inv.</span>
          </div>
          <div
            v-else-if="incomeDelta !== null"
            class="delta-badge"
            :class="incomeDelta >= 0 ? 'good' : 'neutral'"
          >
            <span>{{ incomeDelta >= 0 ? '+' : '' }}{{ incomeDelta.toFixed(0) }}% vs mês ant.</span>
          </div>
        </div>
      </div>

      <!-- Card Despesas -->
      <div class="metric-card">
        <div class="metric-top">
          <div class="icon-bubble expense">
            <ArrowDownRight :size="16" />
          </div>
          <span class="metric-title">Gasto Orçamento</span>
        </div>
        <div class="metric-main">
          <span class="metric-value">
            {{ isPrivate ? '••••' : formatCurrency(summary.expense) }}
          </span>
          <div
            v-if="(summary.investment ?? 0) > 0"
            class="delta-badge neutral"
          >
            <span>Geral: {{ formatCurrency(summary.generalExpense || 0) }}</span>
          </div>
          <div
            v-else-if="expenseDelta !== null"
            class="delta-badge"
            :class="expenseDelta <= 0 ? 'good' : 'alert'"
          >
            <span>{{ expenseDelta >= 0 ? '+' : '' }}{{ expenseDelta.toFixed(0) }}% vs mês ant.</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Banner de Saldo e Poupança -->
    <div
      class="month-summary-banner"
      :class="summary.balance >= 0 ? 'banner-positive' : 'banner-negative'"
    >
      <div class="banner-stat">
        <span class="banner-stat-label">SALDO DO MÊS</span>
        <span class="banner-stat-value">
          {{ isPrivate ? '••••' : (summary.balance >= 0 ? '+' : '') + formatCurrency(summary.balance) }}
        </span>
      </div>

      <div class="banner-divider"></div>

      <div class="banner-stat text-right">
        <div class="savings-label-wrap">
          <PiggyBank :size="14" />
          <span class="banner-stat-label">POUPANÇA</span>
        </div>
        <div class="savings-display">
          <span class="banner-stat-value savings-val">
            {{ summary.savingsRate.toFixed(1) }}%
          </span>
          <span class="status-pill" :class="savingsStatus.class">
            {{ savingsStatus.label }}
          </span>
        </div>
      </div>
    </div>

    <!-- Insights Financeiros Inteligentes -->
    <div class="insights-row">
      <!-- Média Diária -->
      <div class="insight-box">
        <div class="insight-icon-wrap blue">
          <CalendarDays :size="14" />
        </div>
        <div class="insight-info">
          <span class="insight-label">Média diária</span>
          <span class="insight-val">
            {{ isPrivate ? '••••' : formatCurrency(summary.dailyAverageExpense) }}/dia
          </span>
        </div>
      </div>

      <!-- Maior Gasto Único -->
      <div class="insight-box">
        <div class="insight-icon-wrap rose">
          <Flame :size="14" />
        </div>
        <div class="insight-info">
          <span class="insight-label">Maior gasto</span>
          <span class="insight-val" :title="summary.maxSingleExpense?.description || 'Nenhum'">
            {{ summary.maxSingleExpense ? (isPrivate ? '••••' : formatCurrency(summary.maxSingleExpense.amount)) : 'Nenhum' }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kpis-section {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  width: 100%;
  min-width: 0;
}

.metrics-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.65rem;
}

@media (min-width: 350px) {
  .metrics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.metric-card {
  min-width: 0;
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 18px;
  padding: 0.9rem 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  box-shadow: var(--card-shadow);
}

.metric-top {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.icon-bubble {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-bubble.income {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

.icon-bubble.expense {
  background: rgba(244, 63, 94, 0.15);
  color: #f43f5e;
}

.metric-title {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-secondary, #8e8e93);
}

.metric-main {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.metric-value {
  font-size: clamp(1rem, 4vw, 1.25rem);
  font-weight: 800;
  color: var(--text-primary, #ffffff);
  letter-spacing: -0.02em;
  word-break: break-word;
}

.delta-badge {
  display: inline-flex;
  align-items: center;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.15rem 0.45rem;
  border-radius: 6px;
  width: fit-content;
}

.delta-badge.good {
  background: rgba(16, 185, 129, 0.12);
  color: #34d399;
}

.delta-badge.alert {
  background: rgba(244, 63, 94, 0.12);
  color: #fb7185;
}

.delta-badge.neutral {
  background: rgba(142, 142, 147, 0.12);
  color: #a1a1aa;
}

/* Banner de Saldo e Poupança */
.month-summary-banner {
  border-radius: 18px;
  padding: 1rem 1.1rem;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  position: relative;
  overflow: hidden;
}

@media (min-width: 350px) {
  .month-summary-banner {
    flex-direction: row;
    align-items: center;
    padding: 1.05rem 1.25rem;
  }
}

.banner-positive {
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(6, 78, 59, 0.25) 100%);
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.banner-negative {
  background: linear-gradient(135deg, rgba(244, 63, 94, 0.12) 0%, rgba(136, 19, 55, 0.25) 100%);
  border: 1px solid rgba(244, 63, 94, 0.3);
}

.banner-stat {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.banner-stat.text-right {
  align-items: flex-start;
}

@media (min-width: 350px) {
  .banner-stat.text-right {
    align-items: flex-end;
  }
}

.banner-stat-label {
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--text-secondary, #9ca3af);
}

.banner-stat-value {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--text-primary, #ffffff);
}

.savings-label-wrap {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--color-primary-light, #818cf8);
}

.savings-display {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.status-pill {
  font-size: 0.65rem;
  font-weight: 700;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
}

.status-pill-green {
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
}

.status-pill-blue {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  color: var(--color-primary-light, #a5b4fc);
}

.status-pill-yellow {
  background: rgba(245, 158, 11, 0.2);
  color: #fbbf24;
}

.status-pill-red {
  background: rgba(244, 63, 94, 0.2);
  color: #fb7185;
}

.banner-divider {
  display: none;
  width: 1px;
  height: 38px;
  background: rgba(255, 255, 255, 0.1);
}

@media (min-width: 350px) {
  .banner-divider {
    display: block;
  }
}

/* Insights Financeiros Row */
.insights-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.65rem;
}

@media (min-width: 360px) {
  .insights-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.insight-box {
  min-width: 0;
  background: var(--card-tinted-bg, #171719);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.04));
  border-radius: 14px;
  padding: 0.65rem 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  box-shadow: var(--card-shadow);
}

.insight-icon-wrap {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.insight-icon-wrap.blue {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.15));
  color: var(--color-primary-light, #818cf8);
}

.insight-icon-wrap.rose {
  background: rgba(244, 63, 94, 0.15);
  color: #fb7185;
}

.insight-info {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.insight-label {
  font-size: 0.65rem;
  color: var(--text-secondary, #71717a);
  font-weight: 600;
  text-transform: uppercase;
}

.insight-val {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-primary, #e4e4e7);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
