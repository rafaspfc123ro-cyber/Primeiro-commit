<script setup lang="ts">
import {
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowDownRight,
  Target,
  AlertTriangle,
  ChevronRight,
  Clock,
  Plus,
  TrendingUp,
  Wallet,
  Layers,
} from 'lucide-vue-next'
import AnimatedCounter from './AnimatedCounter.vue'
import { formatCurrency, formatDate } from '../utils/formatters'
import { useTheme } from '../composables/useTheme'
import type { Transaction } from '../types/transaction'

const { currentScaleId, currentScale, balanceScales } = useTheme()

defineProps<{
  balance: number
  totalIncome: number
  totalSalary: number
  totalInvestment: number
  budgetExpense: number
  totalGeneralExpense: number
  totalExpense: number
  totalBudget: number
  budgetRemaining: number
  isTotalOverBudget: boolean
  isPrivate: boolean
  recentTransactions?: Transaction[]
}>()

const emit = defineEmits<{
  (e: 'togglePrivacy'): void
  (e: 'openModal'): void
  (e: 'openBudgetModal'): void
  (e: 'openMovementsModal'): void
}>()
</script>

<template>
  <div class="home-cards-wrapper">
    <div class="home-primary-column">
      <!-- Card Principal: Conta FINANCONTROL -->
      <div class="account-card" :class="{ 'is-overbudget': isTotalOverBudget }">
        <!-- Linha do Título: Nome e Olho de Privacidade -->
      <div class="card-header-row">
        <div class="brand-title-wrap">
          <div class="brand-badge-dot"></div>
          <span class="account-title">Conta FINANCONTROL</span>
          <span
            class="status-tag"
            :class="isTotalOverBudget ? 'tag-alert' : 'tag-normal'"
            :style="!isTotalOverBudget ? { color: currentScale.colorDark } : undefined"
          >
            {{ isTotalOverBudget ? 'Limite Excedido' : currentScale.badgeLabel }}
          </span>
        </div>

        <button
          type="button"
          class="privacy-eye-btn"
          :title="isPrivate ? 'Mostrar saldo' : 'Ocultar saldo'"
          @click="emit('togglePrivacy')"
        >
          <EyeOff v-if="isPrivate" :size="18" />
          <Eye v-else :size="18" />
        </button>
      </div>

      <!-- Saldo Principal Disponível (Sobra da Conta) -->
      <div class="balance-section">
        <span class="balance-subtitle">Sobra (Conta)</span>
        <div class="balance-value-row">
          <div v-if="isPrivate" class="masked-balance-text">
            R$ ••••••••
          </div>
          <div v-else class="balance-counter-wrap">
            <AnimatedCounter :value="balance" />
          </div>
        </div>
        <span v-if="!isPrivate && totalInvestment > 0" class="investment-deduction-hint">
          Salário ({{ formatCurrency(totalSalary) }}) − Invest. ({{ formatCurrency(totalInvestment) }})
        </span>

        <!-- Barra de Escala Condicional por Sobra (Conta) -->
        <div class="balance-scale-bar-wrap" :title="`Escala atual: ${currentScale.name} (${currentScale.rangeLabel})`">
          <div class="balance-scale-segments">
            <span
              v-for="scale in balanceScales"
              :key="scale.id"
              class="scale-segment"
              :class="{ active: currentScaleId === scale.id }"
              :style="{ backgroundColor: scale.color }"
            ></span>
          </div>
          <span class="scale-tier-label">
            {{ currentScale.name }} • {{ currentScale.rangeLabel }}
          </span>
        </div>
      </div>

      <!-- Bloco 1: Gasto no orçamento, Investimento e Gasto Geral -->
      <div class="metrics-grid">
        <!-- Gasto no orçamento (soma sem contar o investimento) -->
        <div class="metric-box metric-expense">
          <div class="metric-top">
            <div class="metric-icon-wrap expense">
              <ArrowDownRight :size="12" :stroke-width="2.5" />
            </div>
            <span class="metric-name">Gasto Orçam.</span>
          </div>
          <span class="metric-value expense-color">
            {{ isPrivate ? '••••' : formatCurrency(budgetExpense) }}
          </span>
        </div>

        <!-- Investimento (soma) -->
        <div class="metric-box metric-investment">
          <div class="metric-top">
            <div class="metric-icon-wrap investment">
              <TrendingUp :size="12" :stroke-width="2.5" />
            </div>
            <span class="metric-name">Investimento</span>
          </div>
          <span class="metric-value investment-color">
            {{ isPrivate ? '••••' : formatCurrency(totalInvestment) }}
          </span>
        </div>

        <!-- Gasto Geral (soma dos dois) -->
        <div class="metric-box metric-general">
          <div class="metric-top">
            <div class="metric-icon-wrap general">
              <Layers :size="12" :stroke-width="2.5" />
            </div>
            <span class="metric-name">Gasto Geral</span>
          </div>
          <span class="metric-value general-color">
            {{ isPrivate ? '••••' : formatCurrency(totalGeneralExpense) }}
          </span>
        </div>
      </div>

      <!-- Bloco 2: Receita (Salário), Orçado e Sobra (conta) -->
      <div class="metrics-grid metrics-grid-second">
        <!-- Receita (Salário abatido do investimento) -->
        <div class="metric-box metric-income">
          <div class="metric-top">
            <div class="metric-icon-wrap income">
              <ArrowUpRight :size="12" :stroke-width="2.5" />
            </div>
            <span class="metric-name">Receita (Sal.)</span>
          </div>
          <span class="metric-value income-color">
            {{ isPrivate ? '••••' : formatCurrency(totalIncome) }}
          </span>
        </div>

        <!-- Orçado -->
        <div class="metric-box metric-budget" :class="{ 'budget-alert': isTotalOverBudget }">
          <div class="metric-top">
            <div class="metric-icon-wrap budget">
              <AlertTriangle v-if="isTotalOverBudget" :size="12" :stroke-width="2.5" />
              <Target v-else :size="12" :stroke-width="2.5" />
            </div>
            <span class="metric-name">Orçado</span>
          </div>
          <span class="metric-value budget-color">
            {{ isPrivate ? '••••' : formatCurrency(totalBudget) }}
          </span>
        </div>

        <!-- Sobra (conta) = receita menos Gasto no orçamento -->
        <div class="metric-box metric-balance">
          <div class="metric-top">
            <div class="metric-icon-wrap balance">
              <Wallet :size="12" :stroke-width="2.5" />
            </div>
            <span class="metric-name">Sobra (conta)</span>
          </div>
          <span class="metric-value" :class="balance >= 0 ? 'income-color' : 'expense-color'">
            {{ isPrivate ? '••••' : formatCurrency(balance) }}
          </span>
        </div>
      </div>

      <!-- Faixa Dinâmica de Abatimento do Orçamento -->
      <div
        class="budget-deduction-banner"
        :class="isTotalOverBudget ? 'deduction-alert' : 'deduction-healthy'"
        @click="emit('openBudgetModal')"
      >
        <div class="deduction-info">
          <span class="deduction-title">
            {{ isTotalOverBudget ? '⚠️ Orçamento Estourado' : '🎯 Saldo Restante do Orçamento' }}
          </span>
          <span class="deduction-subtitle">
            {{ isTotalOverBudget ? 'Gastos superaram o teto mensal' : 'Disponível para gastar neste mês' }}
          </span>
        </div>
        <div class="deduction-value-wrap">
          <span v-if="isPrivate" class="deduction-masked">R$ ••••</span>
          <span v-else class="deduction-amount">
            {{ isTotalOverBudget ? '-' : '' }}{{ formatCurrency(Math.abs(budgetRemaining)) }}
          </span>
          <ChevronRight :size="16" class="deduction-chevron" />
        </div>
      </div>
    </div>
    </div>

    <!-- Card de Últimas Movimentações (Extrato Rápido) -->
    <div class="recent-movements-card">
      <div class="recent-header" @click="emit('openMovementsModal')">
        <div class="recent-title-wrap">
          <Clock :size="16" class="recent-icon" />
          <span class="recent-title">Últimas Movimentações</span>
        </div>
        <button type="button" class="view-all-link">
          Ver todas <ChevronRight :size="14" />
        </button>
      </div>

      <!-- Lista de Transações Recentes -->
      <div v-if="recentTransactions && recentTransactions.length > 0" class="recent-items-list">
        <div
          v-for="item in recentTransactions.slice(0, 3)"
          :key="item.id"
          class="recent-item-row"
          @click="emit('openMovementsModal')"
        >
          <div class="item-left">
            <div class="item-dot" :class="item.type"></div>
            <div class="item-details">
              <span class="item-desc">{{ item.description }}</span>
              <span class="item-meta">{{ item.category }} • {{ formatDate(item.date) }}</span>
            </div>
          </div>
          <span class="item-amount" :class="item.type">
            {{ item.type === 'receita' ? '+' : '-' }}{{ isPrivate ? '••••' : formatCurrency(item.amount) }}
          </span>
        </div>
      </div>

      <!-- Estado Vazio -->
      <div v-else class="recent-empty">
        <p>Nenhuma movimentação recente registrada.</p>
        <button type="button" class="add-first-btn" @click="emit('openModal')">
          <Plus :size="14" /> Nova Movimentação
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-cards-wrapper {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  width: 100%;
  min-width: 0;
}

.home-primary-column {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}

/* Card Principal: Conta FINANCONTROL (cor forte com degradê suave do tema) */
.account-card {
  position: relative;
  width: 100%;
  min-width: 0;
  background: linear-gradient(
    135deg,
    var(--color-primary, #f97316) 0%,
    var(--color-primary-dark, #c2410c) 100%
  );
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 22px;
  padding: 1.15rem 1rem 1.05rem;
  color: #ffffff;
  overflow: hidden;
  box-shadow: 0 14px 30px -6px var(--primary-glow, rgba(0, 0, 0, 0.3));
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.account-card.is-overbudget {
  border-color: rgba(244, 63, 94, 0.7);
  box-shadow:
    0 18px 45px -4px rgba(0, 0, 0, 0.45),
    0 0 20px rgba(244, 63, 94, 0.25);
}

/* Header Row */
.card-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.15rem;
}

.brand-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.brand-badge-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.8);
}

.account-title {
  font-size: 0.92rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: #ffffff;
}

.status-tag {
  font-size: 0.62rem;
  font-weight: 700;
  padding: 0.18rem 0.5rem;
  border-radius: 999px;
  text-transform: uppercase;
}

.tag-normal {
  background: #ffffff;
  color: #059669;
}

.tag-alert {
  background: #fff1f2;
  color: #e11d48;
}

.privacy-eye-btn {
  color: #ffffff;
  padding: 0.3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.22);
  transition: all 0.2s;
}

.privacy-eye-btn:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.32);
}

/* Balance Section */
.balance-section {
  margin-bottom: 1rem;
}

.balance-subtitle {
  font-size: 0.72rem;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.9);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.balance-value-row {
  margin-top: 0.2rem;
}

.balance-counter-wrap {
  font-size: clamp(1.55rem, 6.5vw, 2.2rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: #ffffff;
}

.investment-deduction-hint {
  display: inline-block;
  margin-top: 0.3rem;
  font-size: clamp(0.62rem, 2.2vw, 0.72rem);
  font-weight: 600;
  color: #ffffff;
  background: rgba(255, 255, 255, 0.2);
  padding: 0.16rem 0.5rem;
  border-radius: 999px;
  max-width: 100%;
  word-break: break-word;
}

.masked-balance-text {
  font-size: clamp(1.55rem, 6.5vw, 2.2rem);
  font-weight: 800;
  color: rgba(255, 255, 255, 0.92);
  letter-spacing: 0.08em;
}

.balance-scale-bar-wrap {
  margin-top: 0.65rem;
  display: flex;
  flex-direction: column;
  gap: 0.32rem;
}

.balance-scale-segments {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 4px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.22);
}

.scale-segment {
  height: 6px;
  border-radius: 999px;
  opacity: 0.4;
  transition: all 0.25s ease;
}

.scale-segment.active {
  opacity: 1;
  box-shadow: 0 0 0 1.5px #ffffff;
  transform: scaleY(1.2);
}

.scale-tier-label {
  font-size: 0.66rem;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.9);
  letter-spacing: 0.01em;
}

/* Metrics Grid: 1 col (<300px), 2 cols (<375px), 3 cols (>=375px) */
.metrics-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.45rem;
  padding-top: 0.85rem;
  border-top: 1px solid rgba(255, 255, 255, 0.25);
}

@media (min-width: 300px) and (max-width: 374px) {
  .metrics-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .metrics-grid > .metric-box:nth-child(3) {
    grid-column: 1 / -1;
  }
}

@media (min-width: 375px) {
  .metrics-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.metrics-grid-second {
  padding-top: 0.45rem;
  border-top: none;
}

.metric-box {
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.24);
  backdrop-filter: blur(6px);
  border-radius: 14px;
  padding: 0.52rem 0.48rem;
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
  min-width: 0;
}

.metric-top {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.metric-icon-wrap {
  width: 17px;
  height: 17px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.metric-icon-wrap.income,
.metric-icon-wrap.expense,
.metric-icon-wrap.investment,
.metric-icon-wrap.general,
.metric-icon-wrap.balance,
.metric-icon-wrap.budget {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.metric-name {
  font-size: clamp(0.56rem, 2vw, 0.66rem);
  color: rgba(255, 255, 255, 0.88);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.metric-value {
  font-size: clamp(0.76rem, 2.7vw, 0.92rem);
  font-weight: 800;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  color: #ffffff;
}

.income-color,
.expense-color,
.investment-color,
.general-color,
.budget-color {
  color: #ffffff;
}

.budget-alert .metric-value {
  color: #ffe4e6;
}

/* Faixa de Abatimento do Orçamento */
.budget-deduction-banner {
  margin-top: 0.95rem;
  padding: 0.75rem 0.9rem;
  border-radius: 14px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.budget-deduction-banner:active {
  transform: scale(0.98);
}

.deduction-healthy {
  background: rgba(15, 23, 42, 0.86);
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.deduction-alert {
  background: rgba(127, 29, 29, 0.88);
  border: 1px solid rgba(251, 113, 133, 0.45);
}

.deduction-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1 1 150px;
}

.deduction-title {
  font-size: 0.73rem;
  font-weight: 700;
  color: #f1f5f9;
}

.deduction-alert .deduction-title {
  color: #fda4af;
}

.deduction-subtitle {
  font-size: 0.66rem;
  color: #cbd5e1;
}

.deduction-value-wrap {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.92rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  flex-shrink: 0;
}

.deduction-healthy .deduction-amount {
  color: var(--color-primary-light, #38bdf8);
}

.deduction-alert .deduction-amount {
  color: #fda4af;
}

.deduction-chevron {
  color: #cbd5e1;
}

/* Card: Últimas Movimentações */
.recent-movements-card {
  background: var(--card-tinted-bg, #111827);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.08));
  border-radius: 18px;
  padding: 1.1rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  box-shadow: var(--card-shadow);
}

.recent-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}

.recent-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.recent-icon {
  color: var(--color-primary-light, #818cf8);
}

.recent-title {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
}

.view-all-link {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--color-primary-light, #818cf8);
}

.recent-items-list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.recent-item-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.6rem 0.75rem;
  border-radius: 12px;
  background: var(--bg-row-subtle, rgba(255, 255, 255, 0.03));
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.04));
  cursor: pointer;
  transition: background-color 0.2s;
}

.recent-item-row:active {
  background: rgba(255, 255, 255, 0.07);
}

.item-left {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.item-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.item-dot.receita {
  background: #10b981;
  box-shadow: 0 0 6px rgba(16, 185, 129, 0.6);
}

.item-dot.despesa {
  background: #f43f5e;
  box-shadow: 0 0 6px rgba(244, 63, 94, 0.6);
}

.item-details {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.item-desc {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-primary, #f1f5f9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-meta {
  font-size: 0.68rem;
  color: var(--text-secondary, #94a3b8);
}

.item-amount {
  font-size: 0.84rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  flex-shrink: 0;
}

.item-amount.receita {
  color: #34d399;
}

.item-amount.despesa {
  color: #fb7185;
}

.recent-empty {
  text-align: center;
  padding: 1rem 0.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
}

.recent-empty p {
  font-size: 0.78rem;
  color: #94a3b8;
}

.add-first-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.5rem 0.9rem;
  border-radius: 999px;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.15));
  border: 1px solid var(--primary-border, rgba(99, 102, 241, 0.35));
  color: var(--color-primary-light, #818cf8);
  font-size: 0.74rem;
  font-weight: 600;
  transition: all 0.2s;
}

.add-first-btn:active {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.3));
}

/* Formato vertical de celular com rolagem */
@media (min-width: 390px) {
  .account-card {
    padding: 1.35rem 1.25rem 1.2rem;
    border-radius: 24px;
  }
}
</style>
