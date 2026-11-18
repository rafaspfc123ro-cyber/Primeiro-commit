<script setup lang="ts">
import { ChevronLeft, ChevronRight, Calendar, Download } from 'lucide-vue-next'

defineProps<{
  monthName: string
  canExport?: boolean
}>()

const emit = defineEmits<{
  (e: 'navigate', direction: 'prev' | 'next'): void
  (e: 'export'): void
}>()
</script>

<template>
  <div class="month-selector-card">
    <button
      type="button"
      class="nav-month-btn"
      title="Mês Anterior"
      aria-label="Mês Anterior"
      @click="emit('navigate', 'prev')"
    >
      <ChevronLeft :size="20" />
    </button>

    <div class="month-display">
      <Calendar :size="16" class="calendar-icon" />
      <span class="month-text">{{ monthName }}</span>
    </div>

    <div class="actions-right">
      <button
        v-if="canExport"
        type="button"
        class="export-report-btn"
        title="Exportar Relatório Mensal em CSV"
        @click="emit('export')"
      >
        <Download :size="15" />
        <span class="btn-text">Relatório</span>
      </button>

      <button
        type="button"
        class="nav-month-btn"
        title="Próximo Mês"
        aria-label="Próximo Mês"
        @click="emit('navigate', 'next')"
      >
        <ChevronRight :size="20" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.month-selector-card {
  background: #1c1c1e;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 18px;
  padding: 0.65rem 0.85rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
  gap: 0.5rem;
}

.actions-right {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.nav-month-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #242426;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.nav-month-btn:hover {
  background: #2e2e32;
  color: #818cf8;
}

.nav-month-btn:active {
  transform: scale(0.92);
  background: #35353a;
}

.month-display {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.calendar-icon {
  color: #6366f1;
}

.month-text {
  font-size: 0.95rem;
  font-weight: 800;
  color: #ffffff;
  letter-spacing: -0.01em;
}

.export-report-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.45rem 0.75rem;
  background: rgba(99, 102, 241, 0.12);
  border: 1px solid rgba(99, 102, 241, 0.28);
  color: #a5b4fc;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.export-report-btn:hover {
  background: rgba(99, 102, 241, 0.22);
  color: #ffffff;
  border-color: rgba(99, 102, 241, 0.5);
}

@media (max-width: 380px) {
  .export-report-btn .btn-text {
    display: none;
  }
}
</style>
