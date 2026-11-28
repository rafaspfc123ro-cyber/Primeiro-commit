<script setup lang="ts">
import { ref } from 'vue'
import {
  X,
  StickyNote,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Calendar,
} from 'lucide-vue-next'
import { useNotes } from '../composables/useNotes'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const { notes, addNote, toggleNote, removeNote, clearCompleted, uncompletedCount } = useNotes()

const newNoteText = ref('')
const selectedColor = ref('#6366f1')

const NOTE_COLORS = [
  { label: 'Roxo', color: '#6366f1' },
  { label: 'Verde', color: '#10b981' },
  { label: 'Azul', color: '#0ea5e9' },
  { label: 'Amarelo', color: '#f59e0b' },
  { label: 'Rosa', color: '#ec4899' },
]

function handleAdd() {
  if (!newNoteText.value.trim()) return
  addNote(newNoteText.value, selectedColor.value)
  newNoteText.value = ''
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="bottom-sheet">
      <!-- Handle -->
      <div class="drag-handle" @click="emit('close')"></div>

      <!-- Header -->
      <div class="sheet-header">
        <div class="header-left">
          <div class="icon-circle">
            <StickyNote :size="20" />
          </div>
          <div>
            <h3>Notas & Lembretes</h3>
            <p>
              {{ uncompletedCount }} {{ uncompletedCount === 1 ? 'lembrete pendente' : 'lembretes pendentes' }}
            </p>
          </div>
        </div>
        <button class="close-btn" @click="emit('close')">
          <X :size="20" />
        </button>
      </div>

      <!-- Formulário de Nova Nota -->
      <form @submit.prevent="handleAdd" class="new-note-form">
        <div class="input-row">
          <input
            v-model="newNoteText"
            type="text"
            placeholder="Digite uma nova nota ou lembrete..."
            class="note-input"
            autofocus
          />
          <button type="submit" class="add-note-btn" :disabled="!newNoteText.trim()">
            <Plus :size="18" :stroke-width="2.5" />
            <span>Adicionar</span>
          </button>
        </div>

        <!-- Paleta de Cor da Nota -->
        <div class="color-picker-row">
          <span class="color-label">Cor da nota:</span>
          <div class="colors-wrap">
            <button
              v-for="c in NOTE_COLORS"
              :key="c.color"
              type="button"
              class="color-dot-btn"
              :class="{ selected: selectedColor === c.color }"
              :style="{ background: c.color }"
              @click="selectedColor = c.color"
              :title="c.label"
            ></button>
          </div>
        </div>
      </form>

      <!-- Lista de Notas -->
      <div class="notes-container">
        <div v-if="notes.length > 0" class="notes-list">
          <div
            v-for="item in notes"
            :key="item.id"
            class="note-card"
            :class="{ completed: item.isCompleted }"
            :style="{ borderLeftColor: item.color }"
          >
            <button
              type="button"
              class="check-toggle-btn"
              @click="toggleNote(item.id)"
            >
              <CheckCircle2 v-if="item.isCompleted" :size="20" class="check-icon done" />
              <Circle v-else :size="20" class="check-icon undone" />
            </button>

            <div class="note-main-text" @click="toggleNote(item.id)">
              <p class="note-body">{{ item.text }}</p>
              <span class="note-date">
                <Calendar :size="11" />
                {{ item.createdAt }}
              </span>
            </div>

            <button
              type="button"
              class="delete-note-btn"
              title="Excluir nota"
              @click.stop="removeNote(item.id)"
            >
              <Trash2 :size="15" />
            </button>
          </div>

          <!-- Limpar Concluídas -->
          <button
            v-if="notes.some((n) => n.isCompleted)"
            type="button"
            class="clear-completed-btn"
            @click="clearCompleted"
          >
            Limpar Concluídas
          </button>
        </div>

        <!-- Estado Vazio -->
        <div v-else class="notes-empty">
          <div class="empty-icon-wrap">
            <StickyNote :size="28" />
          </div>
          <p class="empty-title">Nenhuma anotação ativa</p>
          <p class="empty-sub">Crie lembretes de contas, metas ou ideias de gastos acima.</p>
        </div>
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
  background: var(--bg-modal, #18181b);
  border: 1px solid var(--primary-border, rgba(255, 255, 255, 0.1));
  width: 100%;
  max-width: 480px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 28px 28px 0 0;
  padding: 1rem 1.4rem 2rem;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.55);
  animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (min-width: 640px) {
  .bottom-sheet {
    border-radius: 28px;
    padding: 1.5rem 1.75rem;
  }
}

.drag-handle {
  width: 42px;
  height: 5px;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 999px;
  margin: 0 auto 1.2rem;
  cursor: pointer;
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.icon-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.18));
  color: var(--color-primary-light, #818cf8);
  display: flex;
  align-items: center;
  justify-content: center;
}

.sheet-header h3 {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

.sheet-header p {
  font-size: 0.78rem;
  color: var(--text-secondary, #8c8c8e);
  margin: 0.15rem 0 0;
}

.close-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-primary, #ffffff);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.15);
}

/* New note form */
.new-note-form {
  background: var(--card-tinted-bg, rgba(255, 255, 255, 0.04));
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.08));
  border-radius: 18px;
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

.input-row {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

@media (min-width: 360px) {
  .input-row {
    flex-direction: row;
  }
}

.note-input {
  flex: 1;
  background: var(--bg-surface-elevated, rgba(255, 255, 255, 0.06));
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.08));
  border-radius: 12px;
  padding: 0.75rem 0.95rem;
  color: var(--text-primary, #ffffff);
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.2s;
}

.note-input:focus {
  border-color: var(--color-primary, #6366f1);
}

.note-input::placeholder {
  color: #64748b;
}

.add-note-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.75rem 1rem;
  border-radius: 12px;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  color: #ffffff;
  font-size: 0.82rem;
  font-weight: 700;
  transition: all 0.2s;
  flex-shrink: 0;
}

.add-note-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.color-picker-row {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.color-label {
  font-size: 0.72rem;
  color: #94a3b8;
  font-weight: 600;
}

.colors-wrap {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.color-dot-btn {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.2s;
  position: relative;
}

.color-dot-btn.selected {
  transform: scale(1.25);
  box-shadow: 0 0 0 2px #fff;
}

/* Notes List */
.notes-container {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.notes-list {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.note-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  background: var(--card-tinted-bg, rgba(255, 255, 255, 0.04));
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-left: 4px solid var(--color-primary, #6366f1);
  border-radius: 14px;
  padding: 0.75rem 0.85rem;
  transition: all 0.2s ease;
  cursor: pointer;
}

.note-card.completed {
  opacity: 0.55;
  background: rgba(255, 255, 255, 0.02);
}

.check-toggle-btn {
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.check-icon.done {
  color: #10b981;
}

.check-icon.undone {
  color: #64748b;
}

.note-main-text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.note-body {
  font-size: 0.88rem;
  color: var(--text-primary, #ffffff);
  line-height: 1.35;
  word-break: break-word;
}

.note-card.completed .note-body {
  text-decoration: line-through;
  color: #94a3b8;
}

.note-date {
  font-size: 0.68rem;
  color: #64748b;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.delete-note-btn {
  color: #64748b;
  padding: 0.35rem;
  border-radius: 8px;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.delete-note-btn:hover {
  color: #f43f5e;
  background: rgba(244, 63, 94, 0.12);
}

.clear-completed-btn {
  margin-top: 0.35rem;
  padding: 0.6rem;
  border-radius: 10px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #94a3b8;
  background: rgba(255, 255, 255, 0.04);
  text-align: center;
  transition: all 0.2s;
}

.clear-completed-btn:hover {
  color: #ffffff;
  background: rgba(255, 255, 255, 0.08);
}

/* Empty State */
.notes-empty {
  text-align: center;
  padding: 2rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.empty-icon-wrap {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.12));
  color: var(--color-primary-light, #818cf8);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.5rem;
}

.empty-title {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
}

.empty-sub {
  font-size: 0.78rem;
  color: #94a3b8;
  max-width: 280px;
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
