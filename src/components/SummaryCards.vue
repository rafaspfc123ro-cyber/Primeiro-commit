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
  Smartphone,
} from 'lucide-vue-next'
import AnimatedCounter from './AnimatedCounter.vue'
import { formatCurrency, formatDate } from '../utils/formatters'
import type { Transaction } from '../types/transaction'

defineProps<{
  balance: number
  totalIncome: number
  totalExpense: number
  totalBudget: number
  budgetRemaining: number
  isTotalOverBudget: boolean
  isPrivate: boolean
  recentTransactions?: Transaction[]
  connectedWalletsCount?: number
}>()

const emit = defineEmits<{
  (e: 'togglePrivacy'): void
  (e: 'openModal'): void
  (e: 'openBudgetModal'): void
  (e: 'openMovementsModal'): void
  (e: 'openWalletModal'): void
}>()
</script>

<template>
  <div class="home-cards-wrapper">
    <!-- Card Principal: Conta FINANCONTROL -->
    <div class="account-card" :class="{ 'is-overbudget': isTotalOverBudget }">
      <!-- Radial Glow Decorativo -->
      <div class="card-glow" :class="{ 'glow-alert': isTotalOverBudget }"></div>

      <!-- Linha do Título: Nome e Olho de Privacidade -->
      <div class="card-header-row">
        <div class="brand-title-wrap">
          <div class="brand-badge-dot"></div>
          <span class="account-title">Conta FINANCONTROL</span>
          <span class="status-tag" :class="isTotalOverBudget ? 'tag-alert' : 'tag-normal'">
            {{ isTotalOverBudget ? 'Limite Excedido' : 'Ativa' }}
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

      <!-- Saldo Principal Disponível -->
      <div class="balance-section">
        <span class="balance-subtitle">Saldo Disponível</span>
        <div class="balance-value-row">
          <div v-if="isPrivate" class="masked-balance-text">
            R$ ••••••••
          </div>
          <div v-else class="balance-counter-wrap">
            <AnimatedCounter :value="balance" />
          </div>
        </div>
      </div>

      <!-- 3 Métricas: Entradas, Saídas e Orçado -->
      <div class="metrics-grid">
        <!-- Entradas -->
        <div class="metric-box metric-income">
          <div class="metric-top">
            <div class="metric-icon-wrap income">
              <ArrowUpRight :size="13" :stroke-width="2.5" />
            </div>
            <span class="metric-name">Entradas</span>
          </div>
          <span class="metric-value income-color">
            {{ isPrivate ? '••••' : formatCurrency(totalIncome) }}
          </span>
        </div>

        <!-- Saídas -->
        <div class="metric-box metric-expense">
          <div class="metric-top">
            <div class="metric-icon-wrap expense">
              <ArrowDownRight :size="13" :stroke-width="2.5" />
            </div>
            <span class="metric-name">Saídas</span>
          </div>
          <span class="metric-value expense-color">
            {{ isPrivate ? '••••' : formatCurrency(totalExpense) }}
          </span>
        </div>

        <!-- Orçado -->
        <div class="metric-box metric-budget" :class="{ 'budget-alert': isTotalOverBudget }">
          <div class="metric-top">
            <div class="metric-icon-wrap budget">
              <AlertTriangle v-if="isTotalOverBudget" :size="13" :stroke-width="2.5" />
              <Target v-else :size="13" :stroke-width="2.5" />
            </div>
            <span class="metric-name">Orçado</span>
          </div>
          <span class="metric-value budget-color">
            {{ isPrivate ? '••••' : formatCurrency(totalBudget) }}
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

    <!-- Card de Acesso Rápido às Metas (Orçamento por Categoria) -->
    <div class="quick-link-card" @click="emit('openBudgetModal')">
      <div class="quick-link-left">
        <div class="quick-icon-wrap">
          <Target :size="20" :stroke-width="2.2" />
        </div>
        <div class="quick-link-text">
          <span class="quick-link-title">Orçamento por Categoria</span>
          <span class="quick-link-sub">Ver metas, limites e abatimento por categoria</span>
        </div>
      </div>
      <ChevronRight :size="18" class="quick-link-chevron" />
    </div>

    <!-- Card de Acesso Rápido à Carteira do Celular -->
    <div class="quick-link-card wallet-shortcut" @click="emit('openWalletModal')">
      <div class="quick-link-left">
        <div class="quick-icon-wrap wallet-icon">
          <Smartphone :size="20" :stroke-width="2.2" />
        </div>
        <div class="quick-link-text">
          <div class="title-with-badge">
            <span class="quick-link-title">Carteira do Celular</span>
            <span class="wallet-badge" :class="(connectedWalletsCount || 0) > 0 ? 'active' : 'idle'">
              {{ (connectedWalletsCount || 0) > 0 ? 'Conectada' : 'Vincular' }}
            </span>
          </div>
          <span class="quick-link-sub">Google Wallet, Apple Pay e cartões aproximados</span>
        </div>
      </div>
      <ChevronRight :size="18" class="quick-link-chevron" />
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
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

/* Card Principal: Conta FINANCONTROL */
.account-card {
  position: relative;
  background: linear-gradient(135deg, #111827 0%, #1a2234 50%, #0f172a 100%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  padding: 1.4rem 1.35rem 1.25rem;
  color: #ffffff;
  overflow: hidden;
  box-shadow:
    0 18px 45px -4px rgba(0, 0, 0, 0.65),
    0 4px 16px rgba(99, 102, 241, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.account-card.is-overbudget {
  border-color: rgba(244, 63, 94, 0.35);
  box-shadow:
    0 18px 45px -4px rgba(0, 0, 0, 0.65),
    0 0 20px rgba(244, 63, 94, 0.15);
}

.card-glow {
  position: absolute;
  top: -40px;
  right: -40px;
  width: 150px;
  height: 150px;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.25) 0%, transparent 70%);
  border-radius: 50%;
  pointer-events: none;
}

.card-glow.glow-alert {
  background: radial-gradient(circle, rgba(244, 63, 94, 0.3) 0%, transparent 70%);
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
  background: #6366f1;
  box-shadow: 0 0 10px rgba(99, 102, 241, 0.9);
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
  background: rgba(16, 185, 129, 0.15);
  color: #34d399;
  border: 1px solid rgba(16, 185, 129, 0.25);
}

.tag-alert {
  background: rgba(244, 63, 94, 0.18);
  color: #fb7185;
  border: 1px solid rgba(244, 63, 94, 0.35);
}

.privacy-eye-btn {
  color: #94a3b8;
  padding: 0.3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.05);
  transition: all 0.2s;
}

.privacy-eye-btn:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.1);
}

/* Balance Section */
.balance-section {
  margin-bottom: 1.25rem;
}

.balance-subtitle {
  font-size: 0.72rem;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.balance-value-row {
  margin-top: 0.25rem;
}

.balance-counter-wrap {
  font-size: 2.15rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: #ffffff;
}

.masked-balance-text {
  font-size: 2.15rem;
  font-weight: 800;
  color: #94a3b8;
  letter-spacing: 0.08em;
}

/* 3-Column Metrics Grid */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.55rem;
  padding-top: 0.95rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.metric-box {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 14px;
  padding: 0.55rem 0.6rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.metric-top {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.metric-icon-wrap {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.metric-icon-wrap.income {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

.metric-icon-wrap.expense {
  background: rgba(244, 63, 94, 0.15);
  color: #f43f5e;
}

.metric-icon-wrap.budget {
  background: rgba(99, 102, 241, 0.2);
  color: #818cf8;
}

.metric-name {
  font-size: 0.65rem;
  color: #94a3b8;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.metric-value {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.income-color {
  color: #34d399;
}

.expense-color {
  color: #fb7185;
}

.budget-color {
  color: #818cf8;
}

.budget-alert .metric-value {
  color: #fb7185;
}

/* Faixa de Abatimento do Orçamento */
.budget-deduction-banner {
  margin-top: 0.95rem;
  padding: 0.75rem 0.95rem;
  border-radius: 14px;
  display: flex;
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
  background: rgba(99, 102, 241, 0.1);
  border: 1px solid rgba(99, 102, 241, 0.22);
}

.deduction-alert {
  background: rgba(244, 63, 94, 0.15);
  border: 1px solid rgba(244, 63, 94, 0.35);
}

.deduction-info {
  display: flex;
  flex-direction: column;
}

.deduction-title {
  font-size: 0.73rem;
  font-weight: 700;
  color: #f1f5f9;
}

.deduction-alert .deduction-title {
  color: #fb7185;
}

.deduction-subtitle {
  font-size: 0.66rem;
  color: #94a3b8;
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
  color: #38bdf8;
}

.deduction-alert .deduction-amount {
  color: #f43f5e;
}

.deduction-chevron {
  color: #94a3b8;
}

/* Card de Atalho: Metas / Orçamento */
.quick-link-card {
  background: #111827;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 18px;
  padding: 0.95rem 1.15rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
}

.quick-link-card:active {
  transform: scale(0.98);
  background: #162032;
}

.quick-link-left {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.quick-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.25));
  border: 1px solid rgba(99, 102, 241, 0.3);
  color: #818cf8;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quick-link-text {
  display: flex;
  flex-direction: column;
}

.quick-link-title {
  font-size: 0.88rem;
  font-weight: 700;
  color: #ffffff;
}

.quick-link-sub {
  font-size: 0.72rem;
  color: #94a3b8;
}

.title-with-badge {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.wallet-badge {
  font-size: 0.62rem;
  font-weight: 700;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  text-transform: uppercase;
}

.wallet-badge.active {
  background: rgba(16, 185, 129, 0.2);
  color: #34d399;
}

.wallet-badge.idle {
  background: rgba(99, 102, 241, 0.2);
  color: #a5b4fc;
}

.wallet-icon {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(99, 102, 241, 0.25));
  border-color: rgba(59, 130, 246, 0.35);
  color: #60a5fa;
}

.quick-link-chevron {
  color: #94a3b8;
}

/* Card: Últimas Movimentações */
.recent-movements-card {
  background: #111827;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 18px;
  padding: 1.1rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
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
  color: #818cf8;
}

.recent-title {
  font-size: 0.88rem;
  font-weight: 700;
  color: #ffffff;
}

.view-all-link {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: #818cf8;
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
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.04);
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
  color: #f1f5f9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-meta {
  font-size: 0.68rem;
  color: #94a3b8;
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
  background: rgba(99, 102, 241, 0.15);
  border: 1px solid rgba(99, 102, 241, 0.35);
  color: #818cf8;
  font-size: 0.74rem;
  font-weight: 600;
  transition: all 0.2s;
}

.add-first-btn:active {
  background: rgba(99, 102, 241, 0.3);
}
</style>
