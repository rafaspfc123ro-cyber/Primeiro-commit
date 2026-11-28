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
  StickyNote,
  TrendingUp,
  Wallet,
  Layers,
  Link2,
} from 'lucide-vue-next'
import AnimatedCounter from './AnimatedCounter.vue'
import { formatCurrency, formatDate } from '../utils/formatters'
import type { Transaction } from '../types/transaction'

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
  connectedWalletsCount?: number
  notesCount?: number
  syncCode?: string
}>()

const emit = defineEmits<{
  (e: 'togglePrivacy'): void
  (e: 'openModal'): void
  (e: 'openBudgetModal'): void
  (e: 'openMovementsModal'): void
  (e: 'openWalletModal'): void
  (e: 'openNotesModal'): void
  (e: 'openThemeModal'): void
  (e: 'openSyncModal'): void
}>()
</script>

<template>
  <div class="home-cards-wrapper">
    <div class="home-primary-column">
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

    <!-- Atalhos Rápidos (Grade responsiva: 1 coluna no celular, 2 colunas em telas médias/grandes) -->
    <div class="shortcuts-grid">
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

      <!-- Card de Acesso Rápido às Notas & Lembretes -->
      <div class="quick-link-card notes-shortcut" @click="emit('openNotesModal')">
        <div class="quick-link-left">
          <div class="quick-icon-wrap notes-icon">
            <StickyNote :size="20" :stroke-width="2.2" />
          </div>
          <div class="quick-link-text">
            <div class="title-with-badge">
              <span class="quick-link-title">Notas & Lembretes</span>
              <span class="notes-badge" v-if="notesCount !== undefined && notesCount > 0">
                {{ notesCount }} {{ notesCount === 1 ? 'pendente' : 'pendentes' }}
              </span>
            </div>
            <span class="quick-link-sub">Lembretes de contas, metas e anotações rápidas</span>
          </div>
        </div>
        <ChevronRight :size="18" class="quick-link-chevron" />
      </div>

      <!-- Card de Acesso Rápido: Vincular Celular & PC / Backup -->
      <div class="quick-link-card sync-shortcut" @click="emit('openSyncModal')">
        <div class="quick-link-left">
          <div class="quick-icon-wrap">
            <Link2 :size="20" :stroke-width="2.2" />
          </div>
          <div class="quick-link-text">
            <div class="title-with-badge">
              <span class="quick-link-title">Vincular Celular & PC</span>
              <span class="wallet-badge active" v-if="syncCode">
                {{ syncCode }}
              </span>
            </div>
            <span class="quick-link-sub">QR Code direto, histórico em tempo real e backup</span>
          </div>
        </div>
        <ChevronRight :size="18" class="quick-link-chevron" />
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

.shortcuts-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
  min-width: 0;
}

/* Card Principal: Conta FINANCONTROL */
.account-card {
  position: relative;
  width: 100%;
  min-width: 0;
  background: var(--account-card-bg, linear-gradient(135deg, #111827 0%, #1a2234 50%, #0f172a 100%));
  border: 1px solid var(--primary-border, rgba(255, 255, 255, 0.1));
  border-radius: 22px;
  padding: 1.15rem 1rem 1.05rem;
  color: var(--text-primary, #ffffff);
  overflow: hidden;
  box-shadow: var(--card-shadow);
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
  background: var(--card-glow-bg, radial-gradient(circle, rgba(99, 102, 241, 0.25) 0%, transparent 70%));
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
  background: var(--color-primary, #6366f1);
  box-shadow: 0 0 10px var(--color-primary, rgba(99, 102, 241, 0.9));
}

.account-title {
  font-size: 0.92rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  color: var(--text-primary, #ffffff);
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
  margin-bottom: 1rem;
}

.balance-subtitle {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-secondary, #94a3b8);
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
  color: var(--text-primary, #ffffff);
}

.investment-deduction-hint {
  display: inline-block;
  margin-top: 0.3rem;
  font-size: clamp(0.62rem, 2.2vw, 0.72rem);
  font-weight: 600;
  color: var(--text-secondary, #94a3b8);
  background: var(--bg-row-subtle, rgba(255, 255, 255, 0.05));
  padding: 0.16rem 0.5rem;
  border-radius: 999px;
  max-width: 100%;
  word-break: break-word;
}

.masked-balance-text {
  font-size: clamp(1.55rem, 6.5vw, 2.2rem);
  font-weight: 800;
  color: var(--text-secondary, #94a3b8);
  letter-spacing: 0.08em;
}

/* Metrics Grid: 1 col (<300px), 2 cols (<375px), 3 cols (>=375px) */
.metrics-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.45rem;
  padding-top: 0.85rem;
  border-top: 1px solid var(--card-border, rgba(255, 255, 255, 0.08));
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
  background: var(--bg-row-subtle, rgba(255, 255, 255, 0.04));
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.06));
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
}

.metric-icon-wrap.income {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
}

.metric-icon-wrap.expense {
  background: rgba(244, 63, 94, 0.15);
  color: #f43f5e;
}

.metric-icon-wrap.investment {
  background: rgba(56, 189, 248, 0.18);
  color: #38bdf8;
}

.metric-icon-wrap.general {
  background: rgba(245, 158, 11, 0.18);
  color: #fbbf24;
}

.metric-icon-wrap.balance,
.metric-icon-wrap.budget {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  color: var(--color-primary-light, #818cf8);
}

.metric-name {
  font-size: clamp(0.56rem, 2vw, 0.66rem);
  color: var(--text-secondary, #94a3b8);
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
}

.income-color {
  color: #34d399;
}

.expense-color {
  color: #fb7185;
}

.investment-color {
  color: #38bdf8;
}

.general-color {
  color: #fbbf24;
}

.budget-color {
  color: var(--color-primary-light, #818cf8);
}

.budget-alert .metric-value {
  color: #fb7185;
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
  background: var(--primary-subtle, rgba(99, 102, 241, 0.1));
  border: 1px solid var(--primary-border, rgba(99, 102, 241, 0.22));
}

.deduction-alert {
  background: rgba(244, 63, 94, 0.15);
  border: 1px solid rgba(244, 63, 94, 0.35);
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
  color: var(--color-primary-light, #38bdf8);
}

.deduction-alert .deduction-amount {
  color: #f43f5e;
}

.deduction-chevron {
  color: #94a3b8;
}

/* Card de Atalho: Metas / Orçamento */
.quick-link-card {
  width: 100%;
  min-width: 0;
  background: var(--card-tinted-bg, #111827);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.08));
  border-radius: 18px;
  padding: 0.9rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  cursor: pointer;
  transition: all 0.25s;
  box-shadow: var(--card-shadow);
}

.quick-link-card:active {
  transform: scale(0.98);
  filter: brightness(1.06);
}

.quick-link-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
  flex: 1;
}

.quick-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--primary-subtle, linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.25)));
  border: 1px solid var(--primary-border, rgba(99, 102, 241, 0.3));
  color: var(--color-primary-light, #818cf8);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.quick-link-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.quick-link-title {
  font-size: clamp(0.84rem, 2.8vw, 0.92rem);
  font-weight: 700;
  color: var(--text-primary, #ffffff);
}

.quick-link-sub {
  font-size: clamp(0.68rem, 2.3vw, 0.74rem);
  color: var(--text-secondary, #94a3b8);
}

.title-with-badge {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.4rem;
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
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  color: var(--color-primary-light, #a5b4fc);
}

.wallet-icon,
.notes-icon {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  border-color: var(--primary-border, rgba(99, 102, 241, 0.35));
  color: var(--color-primary-light, #818cf8);
}

.notes-badge {
  font-size: 0.62rem;
  font-weight: 700;
  padding: 0.1rem 0.45rem;
  border-radius: 999px;
  text-transform: uppercase;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  color: var(--color-primary-light, #a5b4fc);
  border: 1px solid var(--primary-border, rgba(99, 102, 241, 0.3));
}

.quick-link-chevron {
  color: var(--text-secondary, #94a3b8);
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
