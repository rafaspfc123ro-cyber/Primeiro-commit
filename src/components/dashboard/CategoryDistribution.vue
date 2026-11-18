<script setup lang="ts">
import { PieChart, AlertCircle } from 'lucide-vue-next'
import type { MonthSummary } from '../../types/transaction'
import { formatCurrency } from '../../utils/formatters'

defineProps<{
  summary: MonthSummary
  isPrivate?: boolean
}>()
</script>

<template>
  <div class="section-card">
    <div class="section-card-header">
      <div class="section-title-wrap">
        <div class="header-icon-badge pie">
          <PieChart :size="18" />
        </div>
        <div>
          <h4>Categorias em {{ summary.monthName }}</h4>
          <p>Distribuição e concentração dos gastos</p>
        </div>
      </div>
    </div>

    <!-- Empty state se o mês não tiver despesas -->
    <div v-if="summary.categoryBreakdown.length === 0" class="empty-mini">
      <span>Nenhuma despesa cadastrada neste mês.</span>
    </div>

    <!-- Lista de Categorias com Barras Proporcionais -->
    <div v-else class="categories-breakdown-list">
      <div
        v-for="cat in summary.categoryBreakdown"
        :key="cat.category"
        class="cat-breakdown-item"
      >
        <div class="cat-item-top">
          <div class="cat-info">
            <span class="cat-emoji">{{ cat.emoji }}</span>
            <span class="cat-name">{{ cat.category }}</span>
            <span
              v-if="cat.percentage >= 40"
              class="concentration-badge"
              title="Esta categoria consome mais de 40% de todas as despesas do mês"
            >
              <AlertCircle :size="10" />
              Alto Impacto
            </span>
          </div>
          <div class="cat-values">
            <span class="cat-amount">
              {{ isPrivate ? '••••' : formatCurrency(cat.amount) }}
            </span>
            <span class="cat-pct">{{ cat.percentage.toFixed(1) }}%</span>
          </div>
        </div>

        <!-- Barra de progresso da categoria -->
        <div class="cat-progress-track">
          <div
            class="cat-progress-fill"
            :style="{ width: `${cat.percentage}%`, backgroundColor: cat.color }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.section-card {
  background: #1c1c1e;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}

.section-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.header-icon-badge {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: rgba(99, 102, 241, 0.15);
  color: #818cf8;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-icon-badge.pie {
  background: rgba(236, 72, 153, 0.15);
  color: #f472b6;
}

.section-title-wrap h4 {
  font-size: 0.92rem;
  font-weight: 700;
  color: #ffffff;
  margin: 0;
}

.section-title-wrap p {
  font-size: 0.72rem;
  color: #8e8e93;
  margin: 0;
}

.empty-mini {
  padding: 1.5rem 1rem;
  text-align: center;
  color: #71717a;
  font-size: 0.8rem;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 12px;
}

.categories-breakdown-list {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
}

.cat-breakdown-item {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.cat-item-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.cat-info {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.cat-emoji {
  font-size: 1.05rem;
}

.cat-name {
  font-size: 0.82rem;
  font-weight: 600;
  color: #ffffff;
}

.concentration-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.62rem;
  font-weight: 700;
  padding: 0.1rem 0.35rem;
  border-radius: 4px;
  background: rgba(245, 158, 11, 0.15);
  color: #fbbf24;
}

.cat-values {
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
}

.cat-amount {
  font-size: 0.82rem;
  font-weight: 700;
  color: #e4e4e7;
}

.cat-pct {
  font-size: 0.7rem;
  font-weight: 600;
  color: #71717a;
  min-width: 38px;
  text-align: right;
}

.cat-progress-track {
  height: 6px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 999px;
  overflow: hidden;
}

.cat-progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}
</style>
