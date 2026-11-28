<script setup lang="ts">
import {
  SlidersHorizontal,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  Edit3,
} from 'lucide-vue-next'
import type { CategoryBudgetSummary } from '../types/transaction'
import { formatCurrency } from '../utils/formatters'

defineProps<{
  summaries: CategoryBudgetSummary[]
  isPrivate?: boolean
}>()

const emit = defineEmits<{
  (e: 'openBudgetModal'): void
}>()
</script>

<template>
  <div class="category-budgets-section">
    <!-- Header da seção de orçamentos -->
    <div class="budgets-header">
      <div class="header-title">
        <h3>Orçamento por Categoria</h3>
        <p>Acompanhe o consumo e abatimento das suas metas</p>
      </div>

      <button
        type="button"
        class="edit-budgets-btn"
        title="Editar valores orçados"
        @click="emit('openBudgetModal')"
      >
        <SlidersHorizontal :size="14" />
        <span>Ajustar Metas</span>
      </button>
    </div>

    <!-- Lista de Cards por Categoria com Formatação Condicional -->
    <div class="budget-cards-grid">
      <div
        v-for="item in summaries"
        :key="item.category"
        class="budget-card"
        :class="{
          'is-over-budget': item.isOverBudget,
          'is-near-limit': !item.isOverBudget && item.percentage >= 80,
          'is-healthy': !item.isOverBudget && item.percentage < 80,
        }"
      >
        <!-- Topo do Card: Categoria, Emoji e Status -->
        <div class="card-top">
          <div class="category-meta">
            <span class="cat-avatar">{{ item.emoji }}</span>
            <div class="cat-titles">
              <span class="cat-name">{{ item.category }}</span>
              <span class="budget-target">
                Meta: {{ isPrivate ? '••••' : formatCurrency(item.budget) }}
              </span>
            </div>
          </div>

          <!-- Topo Direito: Badge de Status e Atalho de Edição -->
          <div class="card-top-right">
            <div
              class="status-badge"
              :class="{
                'badge-danger': item.isOverBudget,
                'badge-warning': !item.isOverBudget && item.percentage >= 80,
                'badge-success': !item.isOverBudget && item.percentage < 80,
              }"
            >
              <AlertTriangle v-if="item.isOverBudget" :size="12" />
              <span v-if="item.isOverBudget">Estourou</span>
              <span v-else-if="item.percentage >= 80">Atenção</span>
              <span v-else>No Limite</span>
            </div>

            <button
              type="button"
              class="card-edit-shortcut"
              title="Editar ou Gerenciar Meta"
              @click.stop="emit('openBudgetModal')"
            >
              <Edit3 :size="12" />
            </button>
          </div>
        </div>

        <!-- Barra de Progresso com Formatação Condicional -->
        <div class="progress-track">
          <div
            class="progress-fill"
            :class="{
              'fill-danger': item.isOverBudget,
              'fill-warning': !item.isOverBudget && item.percentage >= 80,
              'fill-success': !item.isOverBudget && item.percentage < 80,
            }"
            :style="{ width: `${Math.min(item.percentage, 100)}%` }"
          ></div>
        </div>

        <!-- Rodapé do Card: Abatimento & Saldo Restante -->
        <div class="card-footer">
          <!-- Gasto até o momento -->
          <div class="footer-stat">
            <span class="label">Gasto:</span>
            <span class="val spent-val">
              {{ isPrivate ? '••••' : formatCurrency(item.spent) }}
            </span>
          </div>

          <!-- Valor Abatido / Saldo Restante Condicional -->
          <div class="footer-stat text-right">
            <span class="label">
              {{ item.isOverBudget ? 'Excedido:' : 'Resta:' }}
            </span>
            <span
              class="val remaining-val"
              :class="{
                'val-negative': item.isOverBudget,
                'val-warning': !item.isOverBudget && item.percentage >= 80,
                'val-positive': !item.isOverBudget && item.percentage < 80,
              }"
            >
              <template v-if="isPrivate">••••</template>
              <template v-else>
                {{ item.isOverBudget ? '-' : '' }}{{ formatCurrency(Math.abs(item.remaining)) }}
              </template>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.category-budgets-section {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.budgets-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.65rem;
  padding: 0 0.2rem;
}

.header-title {
  min-width: 0;
  flex: 1 1 180px;
}

.header-title h3 {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-primary, #f8fafc);
  margin: 0;
}

.header-title p {
  font-size: 0.73rem;
  color: var(--text-secondary, #94a3b8);
  margin: 0.15rem 0 0;
}

.edit-budgets-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.12));
  color: var(--color-primary-light, #818cf8);
  border: 1px solid var(--primary-border, rgba(99, 102, 241, 0.25));
  padding: 0.45rem 0.75rem;
  border-radius: 10px;
  font-size: 0.76rem;
  font-weight: 700;
  transition: all 0.2s;
  white-space: nowrap;
}

.edit-budgets-btn:hover {
  background: var(--primary-border, rgba(99, 102, 241, 0.2));
}

.edit-budgets-btn:active {
  transform: scale(0.95);
}

/* Grid em formato vertical de celular */
.budget-cards-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
  width: 100%;
  min-width: 0;
}

.budget-card {
  min-width: 0;
  background: var(--card-tinted-bg, #111827);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.07));
  border-radius: 18px;
  padding: 0.95rem 1.05rem;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: var(--card-shadow);
}

/* Formatação Condicional de Borda e Fundo */
.budget-card.is-over-budget {
  background: linear-gradient(135deg, rgba(244, 63, 94, 0.08) 0%, var(--bg-surface, #111827) 70%);
  border-color: rgba(244, 63, 94, 0.35);
  box-shadow: 0 4px 16px rgba(244, 63, 94, 0.1);
}

.budget-card.is-near-limit {
  border-color: rgba(245, 158, 11, 0.3);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.category-meta {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.cat-avatar {
  font-size: 1.4rem;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--bg-surface-elevated, #1a2234);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.08);
}

.cat-titles {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.cat-name {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-primary, #f8fafc);
}

.budget-target {
  font-size: 0.72rem;
  color: var(--text-secondary, #94a3b8);
  font-weight: 500;
}

/* Badges Condicionais */
.card-top-right {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.card-edit-shortcut {
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #94a3b8;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.card-edit-shortcut:hover {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  color: var(--color-primary-light, #a5b4fc);
  border-color: var(--primary-border, rgba(99, 102, 241, 0.4));
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.22rem 0.55rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
}

.badge-danger {
  background: rgba(244, 63, 94, 0.18);
  color: #f43f5e;
  border: 1px solid rgba(244, 63, 94, 0.35);
  animation: pulseBadge 1.8s infinite ease-in-out;
}

@keyframes pulseBadge {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.65; }
}

.badge-warning {
  background: rgba(245, 158, 11, 0.18);
  color: #fbbf24;
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.badge-success {
  background: rgba(16, 185, 129, 0.14);
  color: #34d399;
  border: 1px solid rgba(16, 185, 129, 0.25);
}

/* Barra de Progresso */
.progress-track {
  width: 100%;
  height: 6px;
  background: var(--bg-surface-elevated, #1a2234);
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.fill-danger {
  background: linear-gradient(90deg, #f43f5e, #e11d48);
}

.fill-warning {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.fill-success {
  background: linear-gradient(90deg, #10b981, #059669);
}

/* Rodapé do Card */
.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.77rem;
}

.footer-stat {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.text-right {
  justify-content: flex-end;
}

.footer-stat .label {
  color: var(--text-secondary, #94a3b8);
  font-size: 0.72rem;
}

.spent-val {
  font-weight: 600;
  color: var(--text-primary, #cbd5e1);
}

.remaining-val {
  font-weight: 700;
}

.val-positive {
  color: #34d399;
}

.val-warning {
  color: #fbbf24;
}

.val-negative {
  color: #fb7185;
  font-weight: 800;
}
</style>
