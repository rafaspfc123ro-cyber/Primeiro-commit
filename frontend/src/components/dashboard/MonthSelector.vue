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
  width: 100%;
  min-width: 0;
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 18px;
  padding: 0.6rem 0.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: var(--card-shadow);
  gap: 0.45rem;
}

.actions-right {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-shrink: 0;
}

.nav-month-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-surface-elevated, #242426);
  color: var(--text-primary, #ffffff);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-subtle, transparent);
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.nav-month-btn:hover {
  background: var(--primary-subtle);
  color: var(--color-primary-light, #818cf8);
  border-color: var(--primary-border);
}

.nav-month-btn:active {
  transform: scale(0.92);
}

.month-display {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
  flex: 1;
  justify-content: center;
}

.calendar-icon {
  color: var(--color-primary, #6366f1);
  flex-shrink: 0;
}

.month-text {
  font-size: clamp(0.84rem, 3.2vw, 1.05rem);
  font-weight: 800;
  color: var(--text-primary, #ffffff);
  letter-spacing: -0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.export-report-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.45rem 0.75rem;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.12));
  border: 1px solid var(--primary-border, rgba(99, 102, 241, 0.28));
  color: var(--color-primary-light, #a5b4fc);
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.export-report-btn:hover {
  background: var(--primary-border, rgba(99, 102, 241, 0.22));
  color: #ffffff;
  border-color: var(--color-primary, rgba(99, 102, 241, 0.5));
}

@media (max-width: 380px) {
  .export-report-btn .btn-text {
    display: none;
  }
}
</style>
