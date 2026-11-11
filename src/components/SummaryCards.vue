<script setup lang="ts">
import { Wallet, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-vue-next'
import AnimatedCounter from './AnimatedCounter.vue'

defineProps<{
  balance: number
  totalIncome: number
  totalExpense: number
}>()
</script>

<template>
  <div class="summary-cards">
    <!-- Card Saldo -->
    <div class="card card-balance" :class="{ 'is-negative': balance < 0 }">
      <div class="card-top">
        <div class="card-info">
          <span class="card-label">Saldo Total</span>
          <div class="card-value-wrapper">
            <AnimatedCounter :value="balance" class="card-value" />
          </div>
        </div>
        <div class="card-icon-container balance-icon">
          <Wallet :size="24" :stroke-width="2.2" />
        </div>
      </div>
      <div class="card-footer">
        <span class="status-chip" :class="balance >= 0 ? 'chip-positive' : 'chip-negative'">
          <component :is="balance >= 0 ? ArrowUpRight : ArrowDownRight" :size="14" />
          {{ balance >= 0 ? 'Saldo Positivo' : 'Saldo Devedor' }}
        </span>
        <span class="footer-hint">Atualizado em tempo real</span>
      </div>
    </div>

    <!-- Card Receitas -->
    <div class="card card-income">
      <div class="card-top">
        <div class="card-info">
          <span class="card-label">Total Entradas</span>
          <div class="card-value-wrapper">
            <AnimatedCounter :value="totalIncome" class="card-value text-income" />
          </div>
        </div>
        <div class="card-icon-container income-icon">
          <TrendingUp :size="24" :stroke-width="2.2" />
        </div>
      </div>
      <div class="card-footer">
        <span class="status-chip chip-income">
          <ArrowUpRight :size="14" />
          Receitas
        </span>
        <span class="footer-hint">Ganhos acumulados</span>
      </div>
    </div>

    <!-- Card Despesas -->
    <div class="card card-expense">
      <div class="card-top">
        <div class="card-info">
          <span class="card-label">Total Saídas</span>
          <div class="card-value-wrapper">
            <AnimatedCounter :value="totalExpense" class="card-value text-expense" />
          </div>
        </div>
        <div class="card-icon-container expense-icon">
          <TrendingDown :size="24" :stroke-width="2.2" />
        </div>
      </div>
      <div class="card-footer">
        <span class="status-chip chip-expense">
          <ArrowDownRight :size="14" />
          Despesas
        </span>
        <span class="footer-hint">Gastos acumulados</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.summary-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.card {
  position: relative;
  background: #ffffff;
  border-radius: 16px;
  padding: 1.5rem;
  border: 1px solid rgba(226, 232, 240, 0.8);
  box-shadow: 0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(15, 23, 42, 0.02);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
}

.card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: transparent;
  transition: background 0.3s ease;
}

.card:hover {
  transform: translateY(-3px);
  box-shadow: 0 12px 28px -4px rgba(15, 23, 42, 0.08), 0 4px 12px -2px rgba(15, 23, 42, 0.04);
  border-color: rgba(203, 213, 225, 0.9);
}

.card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}

.card-info {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.card-label {
  font-size: 0.82rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.card-value-wrapper {
  font-size: 1.85rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.card-icon-container {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  transition: transform 0.3s ease;
}

.card:hover .card-icon-container {
  transform: scale(1.08) rotate(4deg);
}

/* Card Saldo */
.card-balance::before {
  background: linear-gradient(90deg, #3b82f6, #6366f1);
}
.balance-icon {
  background: #eff6ff;
  color: #3b82f6;
}

.card-balance.is-negative::before {
  background: linear-gradient(90deg, #ef4444, #f97316);
}
.card-balance.is-negative .card-value-wrapper {
  color: #ef4444;
}

/* Card Income */
.card-income::before {
  background: linear-gradient(90deg, #10b981, #059669);
}
.income-icon {
  background: #ecfdf5;
  color: #10b981;
}
.text-income {
  color: #059669;
}

/* Card Expense */
.card-expense::before {
  background: linear-gradient(90deg, #f43f5e, #e11d48);
}
.expense-icon {
  background: #fff1f2;
  color: #f43f5e;
}
.text-expense {
  color: #e11d48;
}

/* Footer / Chips */
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 0.85rem;
  border-top: 1px solid #f1f5f9;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.76rem;
  font-weight: 600;
  padding: 0.25rem 0.65rem;
  border-radius: 9999px;
}

.chip-positive {
  background: #ecfdf5;
  color: #047857;
}

.chip-negative {
  background: #fef2f2;
  color: #b91c1c;
}

.chip-income {
  background: #ecfdf5;
  color: #059669;
}

.chip-expense {
  background: #fff1f2;
  color: #e11d48;
}

.footer-hint {
  font-size: 0.75rem;
  color: #94a3b8;
}
</style>
