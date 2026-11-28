<script setup lang="ts">
import { X, Receipt } from 'lucide-vue-next'
import TransactionList from './TransactionList.vue'
import type { Transaction } from '../types/transaction'

defineProps<{
  transactions: Transaction[]
  isPrivate?: boolean
  isLoading?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'remove', id: string): void
}>()
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="bottom-sheet">
      <!-- Drag handle -->
      <div class="drag-handle" @click="emit('close')"></div>

      <!-- Header -->
      <div class="sheet-header">
        <div class="header-title-wrap">
          <div class="icon-badge">
            <Receipt :size="20" />
          </div>
          <div>
            <h3>Movimentações</h3>
            <p>Histórico completo de entradas e saídas</p>
          </div>
        </div>
        <button class="close-btn" @click="emit('close')">
          <X :size="20" />
        </button>
      </div>

      <!-- Transaction List Component inside modal -->
      <div class="modal-body-scroll">
        <TransactionList
          :transactions="transactions"
          :is-private="isPrivate"
          :is-loading="isLoading"
          @remove="emit('remove', $event)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.82);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  animation: fadeIn 0.25s ease;
}

@media (min-width: 640px) {
  .modal-backdrop {
    align-items: center;
    padding: 1.5rem;
  }
}

.bottom-sheet {
  background: var(--bg-modal, #121214);
  border: 1px solid var(--primary-border, rgba(255, 255, 255, 0.08));
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  border-radius: 28px 28px 0 0;
  padding: 1rem 1.35rem 2rem;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.55);
  animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (min-width: 640px) {
  .bottom-sheet {
    border-radius: 28px;
    padding: 1.5rem 1.65rem;
  }
}

.drag-handle {
  width: 42px;
  height: 5px;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 999px;
  margin: 0 auto 1.2rem;
  cursor: pointer;
  flex-shrink: 0;
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.25rem;
  flex-shrink: 0;
}

.header-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.icon-badge {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px var(--primary-glow, rgba(99, 102, 241, 0.4));
}

.sheet-header h3 {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

.sheet-header p {
  font-size: 0.76rem;
  color: var(--text-secondary, #8c8c8e);
  margin: 0.15rem 0 0;
}

.close-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-surface-elevated, #242426);
  color: var(--text-primary, #ffffff);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.close-btn:hover {
  background: var(--primary-subtle);
}

.modal-body-scroll {
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding-right: 0.2rem;
  flex: 1;
  min-height: 0;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideUp {
  from { transform: translateY(100%); }
  to { transform: translateY(0); }
}
</style>
