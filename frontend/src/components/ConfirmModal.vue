<script setup lang="ts">
import { AlertTriangle } from 'lucide-vue-next'

defineProps<{
  title: string
  message: string
  confirmText?: string
  cancelText?: string
  isDanger?: boolean
}>()

const emit = defineEmits<{
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()
</script>

<template>
  <Teleport to="body">
    <div class="modal-backdrop" @click.self="emit('cancel')">
      <div class="confirm-dialog" role="dialog" aria-modal="true">
        <div class="confirm-icon-wrap" :class="{ danger: isDanger }">
          <AlertTriangle :size="24" />
        </div>

        <h3 class="confirm-title">{{ title }}</h3>
        <p class="confirm-message">{{ message }}</p>

        <div class="confirm-actions">
          <button
            type="button"
            class="btn-cancel"
            @click="emit('cancel')"
          >
            {{ cancelText || 'Cancelar' }}
          </button>
          <button
            type="button"
            class="btn-confirm"
            :class="{ danger: isDanger }"
            @click="emit('confirm')"
          >
            {{ confirmText || 'Confirmar' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  animation: fadeIn 0.2s ease;
}

.confirm-dialog {
  background: var(--bg-modal, #18181b);
  border: 1px solid var(--primary-border, rgba(255, 255, 255, 0.1));
  border-radius: 22px;
  padding: 1.5rem 1.4rem;
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.55);
  animation: scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.confirm-icon-wrap {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.9rem;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.15));
  color: var(--color-primary-light, #818cf8);
}

.confirm-icon-wrap.danger {
  background: rgba(244, 63, 94, 0.15);
  color: #fb7185;
}

.confirm-title {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin: 0 0 0.4rem;
}

.confirm-message {
  font-size: 0.82rem;
  color: var(--text-secondary, #a1a1aa);
  margin: 0 0 1.4rem;
  line-height: 1.45;
}

.confirm-actions {
  display: flex;
  gap: 0.75rem;
  width: 100%;
}

.btn-cancel,
.btn-confirm {
  flex: 1;
  padding: 0.75rem;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: all 0.2s;
}

.btn-cancel {
  background: var(--bg-surface-elevated, #27272a);
  color: var(--text-primary, #d4d4d8);
}

.btn-cancel:hover {
  filter: brightness(1.08);
}

.btn-confirm {
  background: var(--color-primary, #6366f1);
  color: #ffffff;
}

.btn-confirm:hover {
  filter: brightness(1.1);
}

.btn-confirm.danger {
  background: #e11d48;
}

.btn-confirm.danger:hover {
  background: #be123c;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleIn {
  from {
    transform: scale(0.92);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
