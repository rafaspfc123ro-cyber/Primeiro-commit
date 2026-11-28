<script setup lang="ts">
import { useTransactions } from '../composables/useTransactions'
import { exportMonthReportToCSV } from '../utils/formatters'
import MonthSelector from '../components/dashboard/MonthSelector.vue'
import DashboardKPIs from '../components/dashboard/DashboardKPIs.vue'
import MonthlyTrendChart from '../components/dashboard/MonthlyTrendChart.vue'

const {
  selectedMonth,
  selectedMonthSummary,
  previousMonthSummary,
  monthlyTrend,
  selectedMonthTransactions,
  navigateMonth,
  setMonth,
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

    <!-- Gráfico Comparativo Mês a Mês -->
    <MonthlyTrendChart
      :trend="monthlyTrend"
      :selected-month="selectedMonth"
      @select-month="setMonth"
    />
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
</style>
