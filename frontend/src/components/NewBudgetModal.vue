<script setup lang="ts">
import { ref, computed } from 'vue'
import { X, Target, Sparkles, Check, DollarSign } from 'lucide-vue-next'
import { useTransactions } from '../composables/useTransactions'
import type { CategoryInfo } from '../constants/categories'

const props = defineProps<{
  metaToEdit?: CategoryInfo | null
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'created', categoryName: string): void
  (e: 'updated', categoryName: string): void
}>()

const { addCategoryAndBudget, updateCategoryAndBudget } = useTransactions()

const isEditing = computed(() => !!props.metaToEdit)

const name = ref(props.metaToEdit?.label || '')
const selectedEmoji = ref(props.metaToEdit?.emoji || '🎯')
const budgetAmount = ref<number | null>(props.metaToEdit?.defaultBudget ?? 500)
const selectedColor = ref(props.metaToEdit?.color || '#6366f1')
const errorMessage = ref('')
const isSaving = ref(false)
const isSuccess = ref(false)

const QUICK_EMOJIS = [
  '🎯', '🏠', '🏡', '🛋️', '🔑', '💡', '💧', '🌐',
  '📱', '💻', '⚡', '🔧', '🍔', '🍕', '🥗', '☕',
  '🛒', '🍷', '🍰', '🚗', '⛽', '🚌', '🚕', '✈️',
  '🏖️', '🏨', '🐶', '🐱', '🐾', '🏥', '💊', '🦷',
  '🩺', '🏋️', '⚽', '🧘', '📚', '🎓', '✏️', '🎮',
  '🎬', '🎵', '🎧', '🎟️', '👗', '👟', '💄', '💈',
  '🎁', '🎉', '👶', '💍', '💳', '💰', '📈', '🛡️',
]
const COLOR_PRESETS = [
  '#6366f1', // Indigo
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#8b5cf6', // Violet
  '#06b6d4', // Cyan
  '#f43f5e', // Rose
  '#3b82f6', // Blue
]

function addQuickBudget(val: number) {
  budgetAmount.value = (budgetAmount.value || 0) + val
}

async function handleSave() {
  errorMessage.value = ''

  if (!name.value.trim()) {
    errorMessage.value = 'Informe o nome da meta/categoria.'
    return
  }

  if (budgetAmount.value === null || budgetAmount.value < 0) {
    errorMessage.value = 'Informe um teto de gastos válido (R$ 0,00 ou maior).'
    return
  }

  isSaving.value = true
  try {
    if (isEditing.value && props.metaToEdit) {
      await updateCategoryAndBudget(props.metaToEdit.label, {
        label: name.value.trim(),
        emoji: selectedEmoji.value,
        defaultBudget: Number(budgetAmount.value),
        color: selectedColor.value,
      })
      isSuccess.value = true
      setTimeout(() => {
        isSuccess.value = false
        emit('updated', name.value.trim())
        emit('close')
      }, 450)
    } else {
      const created = await addCategoryAndBudget({
        label: name.value.trim(),
        emoji: selectedEmoji.value,
        defaultBudget: Number(budgetAmount.value),
        color: selectedColor.value,
        defaultType: 'despesa',
      })
      isSuccess.value = true
      setTimeout(() => {
        isSuccess.value = false
        emit('created', created.label)
        emit('close')
      }, 450)
    }
  } catch (err: any) {
    errorMessage.value = err.message || 'Erro ao salvar meta.'
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <Teleport to="body">
    <div class="modal-backdrop" @click.self="emit('close')">
      <div class="bottom-sheet" role="dialog" aria-modal="true">
      <div class="drag-handle" @click="emit('close')"></div>

      <!-- Header -->
      <div class="sheet-header">
        <div class="header-title-wrap">
          <div class="icon-badge" :style="{ backgroundColor: selectedColor }">
            <span class="preview-emoji">{{ selectedEmoji }}</span>
          </div>
          <div>
            <h3>{{ isEditing ? 'Editar Meta & Categoria' : 'Nova Meta & Categoria' }}</h3>
            <p>{{ isEditing ? 'Atualize o nome, emoji, teto de gastos e cor' : 'Define o teto de gastos e cria a categoria no app' }}</p>
          </div>
        </div>
        <button class="close-btn" @click="emit('close')">
          <X :size="20" />
        </button>
      </div>

      <form @submit.prevent="handleSave" class="form-content">
        <!-- Nome da Meta / Categoria -->
        <div class="input-card">
          <label>
            <Sparkles :size="15" />
            <span>Nome da Meta e Categoria</span>
          </label>
          <input
            v-model="name"
            type="text"
            required
            placeholder="Ex: Pets, Assinaturas, Carro, Viagens..."
            class="clean-input"
            autofocus
          />
        </div>

        <!-- Seletor de Emoji -->
        <div class="input-card">
          <label>
            <span>Ícone / Emoji Representativo</span>
          </label>
          <div class="emoji-picker-row">
            <button
              v-for="em in QUICK_EMOJIS"
              :key="em"
              type="button"
              class="emoji-btn"
              :class="{ active: selectedEmoji === em }"
              @click="selectedEmoji = em"
            >
              {{ em }}
            </button>
          </div>
        </div>

        <!-- Orçamento / Teto Mensal -->
        <div class="input-card">
          <label>
            <DollarSign :size="15" />
            <span>Teto Mensal de Gastos (Orçamento)</span>
          </label>
          <div class="amount-input-wrap">
            <span class="currency-prefix">R$</span>
            <input
              v-model.number="budgetAmount"
              type="number"
              step="any"
              min="0"
              required
              placeholder="0,00"
              class="amount-input"
            />
          </div>

          <div class="quick-chips">
            <button type="button" class="quick-chip" @click="addQuickBudget(100)">+100</button>
            <button type="button" class="quick-chip" @click="addQuickBudget(250)">+250</button>
            <button type="button" class="quick-chip" @click="addQuickBudget(500)">+500</button>
            <button type="button" class="quick-chip" @click="addQuickBudget(1000)">+1.000</button>
          </div>
        </div>

        <!-- Cores Temáticas -->
        <div class="input-card">
          <label>
            <span>Cor de Destaque</span>
          </label>
          <div class="color-palette-row">
            <button
              v-for="color in COLOR_PRESETS"
              :key="color"
              type="button"
              class="color-btn"
              :style="{ backgroundColor: color }"
              :class="{ active: selectedColor === color }"
              @click="selectedColor = color"
            >
              <Check v-if="selectedColor === color" :size="14" class="check-icon" />
            </button>
          </div>
        </div>

        <!-- Mensagem de erro -->
        <p v-if="errorMessage" class="error-msg">
          {{ errorMessage }}
        </p>

        <!-- Botão de Ação -->
        <button
          type="submit"
          class="submit-action-btn"
          :class="{ 'is-done': isSuccess }"
          :disabled="isSaving"
        >
          <Check v-if="isSuccess" :size="20" />
          <span v-else>
            {{ isSaving ? 'Salvando...' : (isEditing ? 'Salvar Alterações' : 'Criar Meta e Categoria') }}
          </span>
        </button>
      </form>
    </div>
  </div>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  z-index: 1500;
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
  background: var(--bg-modal, #141416);
  border: 1px solid var(--primary-border, rgba(255, 255, 255, 0.08));
  width: 100%;
  max-width: 480px;
  max-height: 92vh;
  overflow-y: auto;
  border-radius: 28px 28px 0 0;
  padding: 1rem 1.4rem 2.2rem;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.55);
  animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (min-width: 640px) {
  .bottom-sheet {
    border-radius: 28px;
    padding: 1.5rem 1.6rem;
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
  margin-bottom: 1.35rem;
}

.header-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.icon-badge {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.preview-emoji {
  font-size: 1.35rem;
}

.sheet-header h3 {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

.sheet-header p {
  font-size: 0.75rem;
  color: var(--text-secondary, #8e8e93);
  margin: 0.15rem 0 0;
}

.close-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-surface-elevated, rgba(255, 255, 255, 0.08));
  color: var(--text-secondary, #8e8e93);
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
}

.close-btn:hover {
  background: var(--primary-subtle);
  color: var(--text-primary, #ffffff);
}

.form-content {
  display: flex;
  flex-direction: column;
  gap: 1.05rem;
}

.input-card {
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 16px;
  padding: 0.85rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.input-card label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary, #8e8e93);
}

.clean-input {
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary, #ffffff);
  font-size: 0.95rem;
  font-weight: 500;
  width: 100%;
}

.emoji-picker-row {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(38px, 1fr));
  gap: 0.4rem;
  max-height: 155px;
  overflow-y: auto;
  padding: 0.25rem;
}

.emoji-btn {
  background: var(--bg-surface-elevated, #242426);
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.06));
  border-radius: 10px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s;
}

.emoji-btn.active {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.25));
  border-color: var(--color-primary-light, #818cf8);
  transform: scale(1.1);
}

.amount-input-wrap {
  display: flex;
  align-items: baseline;
  gap: 0.35rem;
}

.currency-prefix {
  font-size: 1.15rem;
  font-weight: 800;
  color: var(--color-primary-light, #818cf8);
}

.amount-input {
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary, #ffffff);
  font-size: 1.45rem;
  font-weight: 800;
  width: 100%;
}

.quick-chips {
  display: flex;
  gap: 0.4rem;
  margin-top: 0.35rem;
}

.quick-chip {
  background: var(--bg-surface-elevated, #242426);
  color: var(--text-secondary, #a1a1aa);
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.05));
  border-radius: 999px;
  padding: 0.25rem 0.65rem;
  font-size: 0.72rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.quick-chip:hover {
  background: var(--primary-subtle);
  color: var(--text-primary, #ffffff);
  border-color: var(--primary-border);
}

.color-palette-row {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  overflow-x: auto;
}

.color-btn {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  transition: transform 0.2s;
  flex-shrink: 0;
}

.color-btn.active {
  transform: scale(1.18);
  outline: 2px solid #ffffff;
  outline-offset: 2px;
}

.error-msg {
  color: #fb7185;
  font-size: 0.78rem;
  font-weight: 600;
  text-align: center;
}

.submit-action-btn {
  background: var(--primary-gradient, #6366f1);
  color: #ffffff;
  border: none;
  border-radius: 16px;
  padding: 1rem;
  font-size: 0.95rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  box-shadow: 0 4px 18px var(--primary-glow, rgba(99, 102, 241, 0.4));
}

.submit-action-btn:hover {
  filter: brightness(1.1);
}

.submit-action-btn.is-done {
  background: #10b981;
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
