<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  X,
  TrendingUp,
  TrendingDown,
  Calendar,
  DollarSign,
  Tag,
  FileText,
  Check,
  StickyNote,
} from 'lucide-vue-next'
import type { Transaction, TransactionCategory, TransactionType } from '../types/transaction'
import { CATEGORIES } from '../constants/categories'
import { useTransactions } from '../composables/useTransactions'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const {
  addTransaction,
  updateTransaction,
  transactionToEdit,
  closeTransactionModal,
  dynamicCategories,
} = useTransactions()

const isEditing = computed(() => !!transactionToEdit.value)
const today = new Date().toISOString().slice(0, 10)

const type = ref<TransactionType>(transactionToEdit.value?.type || 'despesa')
const description = ref(transactionToEdit.value?.description || '')
const note = ref('')
const amount = ref<number | null>(transactionToEdit.value?.amount ?? null)
const category = ref<TransactionCategory>(
  transactionToEdit.value?.category || (type.value === 'receita' ? 'Salário' : 'Alimentação')
)
const date = ref(transactionToEdit.value?.date || today)
const errorMessage = ref('')
const isSaving = ref(false)
const isSuccess = ref(false)

// Opções de categorias filtradas: na opção entrada, APENAS Salário e Investimentos
const availableCategories = computed(() => {
  if (type.value === 'receita') {
    const allowed = ['Salário', 'Investimentos']
    return dynamicCategories.value.filter((cat) => allowed.includes(cat.label))
  }
  return dynamicCategories.value.filter((cat) => cat.label !== 'Salário' && cat.label !== 'Investimentos')
})

function resetMobileViewport() {
  if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
    document.activeElement.blur()
  }
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: window.scrollY, left: 0 })
  }
}

function handleClose() {
  resetMobileViewport()
  closeTransactionModal()
  emit('close')
}

function setType(t: TransactionType) {
  type.value = t
  if (t === 'receita') {
    if (category.value !== 'Salário' && category.value !== 'Investimentos') {
      category.value = 'Salário'
    }
  } else {
    if (category.value === 'Salário' || category.value === 'Investimentos') {
      category.value = 'Alimentação'
    }
  }
}

async function handleSubmit() {
  errorMessage.value = ''

  if (!description.value.trim()) {
    errorMessage.value = 'Digite o nome ou descrição da transação.'
    return
  }

  if (!amount.value || amount.value <= 0) {
    errorMessage.value = 'Digite um valor válido maior que zero.'
    return
  }

  const cleanDesc = description.value.trim()
  const finalDescription = note.value.trim() && !cleanDesc.includes(note.value.trim())
    ? `${cleanDesc} • ${note.value.trim()}`
    : cleanDesc

  isSaving.value = true
  try {
    if (isEditing.value && transactionToEdit.value) {
      await updateTransaction(transactionToEdit.value.id, {
        description: finalDescription,
        amount: Number(amount.value),
        type: type.value,
        category: category.value,
        date: date.value || today,
      })
    } else {
      await addTransaction({
        description: finalDescription,
        amount: Number(amount.value),
        type: type.value,
        category: category.value,
        date: date.value || today,
      })
    }

    isSuccess.value = true
    setTimeout(() => {
      isSuccess.value = false
      handleClose()
    }, 450)
  } catch (err: any) {
    errorMessage.value = err.message || 'Erro ao salvar transação. Verifique se o servidor está ativo.'
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <div class="modal-backdrop" @click.self="handleClose">
    <div class="bottom-sheet">
      <!-- Handle -->
      <div class="drag-handle" @click="handleClose"></div>

      <!-- Top Bar -->
      <div class="sheet-header">
        <div>
          <h3>{{ isEditing ? 'Editar Movimentação' : 'Nova Movimentação' }}</h3>
          <p>{{ isEditing ? 'Atualize as informações do lançamento' : 'Registre entradas ou saídas rapidamente' }}</p>
        </div>
        <button class="close-btn" @click="handleClose">
          <X :size="20" />
        </button>
      </div>

      <!-- Type Switcher (Receita vs Despesa) Estilo Nubank -->
      <div class="type-segmented">
        <button
          type="button"
          class="seg-btn expense"
          :class="{ active: type === 'despesa' }"
          @click="setType('despesa')"
        >
          <TrendingDown :size="18" />
          <span>Saída (Despesa)</span>
        </button>
        <button
          type="button"
          class="seg-btn income"
          :class="{ active: type === 'receita' }"
          @click="setType('receita')"
        >
          <TrendingUp :size="18" />
          <span>Entrada (Receita)</span>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="form-content">
        <!-- Amount Input Hero -->
        <div class="amount-hero" :class="type">
          <span class="currency-prefix">R$</span>
          <input
            v-model.number="amount"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0,00"
            inputmode="decimal"
            required
            class="amount-input"
          />
        </div>

        <!-- Description Input -->
        <div class="input-card">
          <label>
            <FileText :size="15" />
            <span>Descrição</span>
          </label>
          <input
            v-model="description"
            type="text"
            placeholder="Ex: Mercado, Aluguel, Salário..."
            required
            class="clean-input"
          />
        </div>

        <!-- Category Grid Chips (Opção de entrada tem apenas Salário e Investimentos) -->
        <div class="category-section">
          <label class="section-label">
            <Tag :size="15" />
            <span>Categoria {{ type === 'receita' ? '(Entrada)' : '(Saída)' }}</span>
          </label>
          <div class="category-grid" :class="{ 'two-cols': type === 'receita' }">
            <button
              v-for="cat in availableCategories"
              :key="cat.label"
              type="button"
              class="cat-chip"
              :class="{ selected: category === cat.label }"
              @click="category = cat.label"
            >
              <span class="cat-emoji">{{ cat.emoji }}</span>
              <span class="cat-text">{{ cat.label }}</span>
            </button>
          </div>
        </div>

        <!-- Note Input (Opcional) -->
        <div class="input-card">
          <label>
            <StickyNote :size="15" />
            <span>Nota / Observação (Opcional)</span>
          </label>
          <input
            v-model="note"
            type="text"
            placeholder="Ex: Comprovante guardado, lembrete..."
            class="clean-input"
          />
        </div>

        <!-- Date Input -->
        <div class="input-card">
          <label>
            <Calendar :size="15" />
            <span>Data</span>
          </label>
          <input
            v-model="date"
            type="date"
            required
            class="clean-input date-input"
          />
        </div>

        <!-- Error message if any -->
        <p v-if="errorMessage" class="error-msg">
          {{ errorMessage }}
        </p>

        <!-- Submit Button Estilo Nubank (Pílula Roxa) -->
        <button
          type="submit"
          class="submit-action-btn"
          :class="[type, { 'is-done': isSuccess }]"
          :disabled="isSaving"
        >
          <Check v-if="isSuccess" :size="20" />
          <span v-else>
            {{ isSaving ? 'Salvando...' : (isEditing ? 'Salvar Alterações' : `Confirmar ${type === 'receita' ? 'Entrada' : 'Saída'}`) }}
          </span>
        </button>
      </form>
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
  max-width: 460px;
  max-height: 88dvh;
  overflow-y: auto;
  overflow-x: hidden;
  border-radius: 26px 26px 0 0;
  padding: 0.9rem 1.05rem calc(1.5rem + var(--sab));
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

.sheet-header h3 {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

.sheet-header p {
  font-size: 0.8rem;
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

/* Type Segmented Switch Nubank */
.type-segmented {
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, transparent);
  padding: 0.35rem;
  border-radius: 16px;
  gap: 0.4rem;
  margin-bottom: 1.25rem;
}

.seg-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 0.5rem;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary, #8c8c8e);
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.seg-btn.expense.active {
  background: var(--bg-surface-elevated, #242426);
  color: #fb7185;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.seg-btn.income.active {
  background: var(--bg-surface-elevated, #242426);
  color: #34d399;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.form-content {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

/* Hero Amount Input */
.amount-hero {
  background: var(--card-tinted-bg, #1c1c1e);
  border: 2px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 20px;
  padding: 1.1rem 1.4rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: border-color 0.2s;
}

.amount-hero.despesa:focus-within {
  border-color: #f43f5e;
  box-shadow: 0 0 20px rgba(244, 63, 94, 0.25);
}

.amount-hero.receita:focus-within {
  border-color: #10b981;
  box-shadow: 0 0 20px rgba(16, 185, 129, 0.2);
}

.currency-prefix {
  font-size: 1.5rem;
  font-weight: 700;
  color: #8c8c8e;
}

.amount-input {
  background: transparent;
  border: none;
  font-size: clamp(1.55rem, 6vw, 2rem);
  font-weight: 800;
  color: var(--text-primary, #ffffff);
  width: 100%;
  min-width: 0;
  text-align: left;
  outline: none;
  font-family: inherit;
}

.amount-hero.despesa .amount-input {
  color: var(--text-primary, #ffffff);
}

.amount-hero.receita .amount-input {
  color: #34d399;
}

/* Input Cards */
.input-card {
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 16px;
  padding: 0.75rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.input-card label,
.section-label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--text-secondary, #8c8c8e);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.clean-input {
  background: transparent;
  border: none;
  outline: none;
  font-size: 1rem;
  color: var(--text-primary, #ffffff);
  width: 100%;
  min-width: 0;
}

.clean-input::placeholder {
  color: var(--text-muted, #5e5e62);
}

.date-input {
  color-scheme: var(--date-scheme, dark);
}

/* Category Grid Chips Estilo Nubank */
.category-section {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

@media (min-width: 360px) {
  .category-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.category-grid.two-cols {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.cat-chip {
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 14px;
  padding: 0.65rem 0.4rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  transition: all 0.2s ease;
}

.cat-chip:active {
  transform: scale(0.96);
}

.cat-chip.selected {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  border-color: var(--color-primary, #6366f1);
}

.cat-emoji {
  font-size: 1.25rem;
}

.cat-text {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-primary, #ffffff);
}

.cat-chip.selected .cat-text {
  color: var(--color-primary-light, #818cf8);
}

.error-msg {
  color: #f43f5e;
  font-size: 0.82rem;
  text-align: center;
  background: rgba(244, 63, 94, 0.12);
  padding: 0.5rem;
  border-radius: 10px;
}

/* Submit Action Button */
.submit-action-btn {
  margin-top: 0.5rem;
  padding: 1.05rem;
  border-radius: 999px;
  font-size: 1rem;
  font-weight: 700;
  color: #ffffff;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  box-shadow: 0 4px 20px var(--primary-glow, rgba(99, 102, 241, 0.45));
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.25s;
}

.submit-action-btn:hover {
  filter: brightness(1.1);
}

.submit-action-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.submit-action-btn.is-done {
  background: #10b981 !important;
  transform: scale(0.98);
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
