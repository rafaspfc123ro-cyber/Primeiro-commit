<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  X,
  SlidersHorizontal,
  Check,
  Target,
  AlertTriangle,
  Plus,
  Edit3,
  Trash2,
} from 'lucide-vue-next'
import { formatCurrency } from '../utils/formatters'
import { useTransactions } from '../composables/useTransactions'
import type { CategoryBudgetSummary } from '../types/transaction'
import type { CategoryInfo } from '../constants/categories'
import NewBudgetModal from './NewBudgetModal.vue'
import ConfirmModal from './ConfirmModal.vue'

const props = defineProps<{
  initialBudgets: Record<string, number>
  summaries: CategoryBudgetSummary[]
  isPrivate?: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
}>()

const {
  updateMultipleBudgets,
  deleteCategoryAndBudget,
  expenseCategories,
  budgets,
} = useTransactions()

// Estado local editável das metas
const editableBudgets = ref<Record<string, number>>({ ...props.initialBudgets })
const isSaving = ref(false)
const isSavedSuccess = ref(false)
const errorMessage = ref('')

// Estados de Edição e Exclusão de Meta
const isNewGoalOpen = ref(false)
const metaToEdit = ref<CategoryInfo | null>(null)
const metaToDelete = ref<string | null>(null)

function openNewGoal() {
  metaToEdit.value = null
  isNewGoalOpen.value = true
}

function openEditGoal(cat: CategoryInfo) {
  metaToEdit.value = cat
  isNewGoalOpen.value = true
}

function requestDeleteGoal(label: string) {
  metaToDelete.value = label
}

async function confirmDeleteGoal() {
  if (metaToDelete.value) {
    const targetLabel = metaToDelete.value
    await deleteCategoryAndBudget(targetLabel)
    delete editableBudgets.value[targetLabel]
    metaToDelete.value = null
  }
}

function cancelDeleteGoal() {
  metaToDelete.value = null
}

function onGoalSaved(categoryName: string) {
  editableBudgets.value = {
    ...editableBudgets.value,
    [categoryName]: budgets.value[categoryName] || 0,
  }
}

// Mapa de gastos atuais por categoria para cálculo instantâneo enquanto edita
const spentMap = computed(() => {
  const map: Record<string, number> = {}
  props.summaries.forEach((s) => {
    map[s.category] = s.spent
  })
  return map
})

// Soma total do orçamento configurado
const totalBudgetSum = computed(() => {
  return expenseCategories.value.reduce((acc, cat) => {
    return acc + (Number(editableBudgets.value[cat.label]) || 0)
  }, 0)
})

const totalSpentSum = computed(() => {
  return props.summaries.reduce((acc, s) => acc + s.spent, 0)
})

async function handleSave() {
  errorMessage.value = ''
  isSaving.value = true
  const payload = expenseCategories.value.map((cat) => ({
    category: cat.label,
    amount: Number(editableBudgets.value[cat.label]) || 0,
  }))

  try {
    await updateMultipleBudgets(payload)
    isSavedSuccess.value = true
    setTimeout(() => {
      isSavedSuccess.value = false
      emit('close')
    }, 450)
  } catch (err: any) {
    errorMessage.value = err.message || 'Erro ao salvar metas. Verifique se o servidor está ativo.'
  } finally {
    isSaving.value = false
  }
}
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
            <SlidersHorizontal :size="20" />
          </div>
          <div>
            <h3>Orçamento por Categoria</h3>
            <p>Metas, abatimento em tempo real e tetos mensais</p>
          </div>
        </div>
        <button class="close-btn" @click="emit('close')">
          <X :size="20" />
        </button>
      </div>

      <div class="modal-scroll-area">
        <!-- Resumo Geral do Orçamento Estilo Nubank -->
        <div class="budget-overview-card">
          <div class="overview-col">
            <span class="overview-label">Total Orçado</span>
            <span class="overview-val highlight">
              {{ isPrivate ? '••••' : formatCurrency(totalBudgetSum) }}
            </span>
          </div>
          <div class="overview-divider"></div>
          <div class="overview-col">
            <span class="overview-label">Total Gasto</span>
            <span class="overview-val spent">
              {{ isPrivate ? '••••' : formatCurrency(totalSpentSum) }}
            </span>
          </div>
          <div class="overview-divider"></div>
          <div class="overview-col">
            <span class="overview-label">Saldo Restante</span>
            <span
              class="overview-val"
              :class="totalSpentSum > totalBudgetSum ? 'alert' : 'positive'"
            >
              <template v-if="isPrivate">••••</template>
              <template v-else>
                {{ totalSpentSum > totalBudgetSum ? '-' : '' }}{{ formatCurrency(Math.abs(totalBudgetSum - totalSpentSum)) }}
              </template>
            </span>
          </div>
        </div>

        <!-- Botão para Criar Nova Meta & Categoria -->
        <div class="add-goal-banner">
          <button
            type="button"
            class="open-new-goal-btn"
            @click="openNewGoal"
          >
            <Plus :size="16" />
            <span>Criar Nova Meta & Categoria</span>
          </button>
        </div>

        <!-- Formulário e Lista de Categorias com Abatimento e Formatação Condicional -->
        <form @submit.prevent="handleSave" class="budgets-form">
          <div class="inputs-list">
            <div
              v-for="cat in expenseCategories"
              :key="cat.label"
              class="category-budget-card"
              :class="{
                'is-over': (spentMap[cat.label] || 0) > (Number(editableBudgets[cat.label]) || 0),
                'is-warning': (spentMap[cat.label] || 0) <= (Number(editableBudgets[cat.label]) || 0) &&
                  (Number(editableBudgets[cat.label]) || 0) > 0 &&
                  ((spentMap[cat.label] || 0) / (Number(editableBudgets[cat.label]) || 1)) >= 0.8,
              }"
            >
              <!-- Linha Superior: Nome, Emoji e Campo de Edição da Meta -->
              <div class="card-main-row">
                <div class="cat-info-wrap">
                  <span class="cat-emoji">{{ cat.emoji }}</span>
                  <div class="cat-names">
                    <span class="cat-title">{{ cat.label }}</span>
                    <span class="spent-text">
                      Gasto: {{ isPrivate ? '••••' : formatCurrency(spentMap[cat.label] || 0) }}
                    </span>
                  </div>
                </div>

                <!-- Input numérico para você fornecer o valor orçado -->
                <div class="input-target-wrap">
                  <span class="target-label">Meta (R$)</span>
                  <input
                    v-model.number="editableBudgets[cat.label]"
                    type="number"
                    step="10"
                    min="0"
                    placeholder="0"
                    class="target-input"
                  />
                </div>
              </div>

              <!-- Barra de Progresso com Formatação Condicional -->
              <div class="progress-bar-wrap">
                <div
                  class="progress-fill"
                  :class="{
                    'fill-danger': (spentMap[cat.label] || 0) > (Number(editableBudgets[cat.label]) || 0),
                    'fill-warning': (spentMap[cat.label] || 0) <= (Number(editableBudgets[cat.label]) || 0) &&
                      (Number(editableBudgets[cat.label]) || 0) > 0 &&
                      ((spentMap[cat.label] || 0) / (Number(editableBudgets[cat.label]) || 1)) >= 0.8,
                    'fill-normal': (spentMap[cat.label] || 0) <= (Number(editableBudgets[cat.label]) || 0) &&
                      ((spentMap[cat.label] || 0) / (Number(editableBudgets[cat.label]) || 1)) < 0.8,
                  }"
                  :style="{
                    width: `${Math.min(
                      (Number(editableBudgets[cat.label]) || 0) > 0
                        ? ((spentMap[cat.label] || 0) / (Number(editableBudgets[cat.label]) || 1)) * 100
                        : 0,
                      100
                    )}%`,
                  }"
                ></div>
              </div>

              <!-- Linha de Abatimento e Status Condicional -->
              <div class="card-bottom-row">
                <!-- Status badge -->
                <div class="status-indicator">
                  <template v-if="(spentMap[cat.label] || 0) > (Number(editableBudgets[cat.label]) || 0)">
                    <span class="badge-danger">
                      <AlertTriangle :size="12" />
                      Estourou
                    </span>
                  </template>
                  <template v-else-if="(Number(editableBudgets[cat.label]) || 0) > 0 && ((spentMap[cat.label] || 0) / (Number(editableBudgets[cat.label]) || 1)) >= 0.8">
                    <span class="badge-warning">Atenção</span>
                  </template>
                  <template v-else>
                    <span class="badge-normal">No Limite</span>
                  </template>
                </div>

                <!-- Abatimento: Saldo Restante ou Excedido -->
                <div class="remaining-indicator">
                  <span class="remaining-label">
                    {{ (spentMap[cat.label] || 0) > (Number(editableBudgets[cat.label]) || 0) ? 'Excedeu:' : 'Resta:' }}
                  </span>
                  <span
                    class="remaining-val"
                    :class="{
                      'val-alert': (spentMap[cat.label] || 0) > (Number(editableBudgets[cat.label]) || 0),
                      'val-ok': (spentMap[cat.label] || 0) <= (Number(editableBudgets[cat.label]) || 0),
                    }"
                  >
                    <template v-if="isPrivate">••••</template>
                    <template v-else>
                      {{ (spentMap[cat.label] || 0) > (Number(editableBudgets[cat.label]) || 0) ? '-' : '' }}
                      {{ formatCurrency(Math.abs((Number(editableBudgets[cat.label]) || 0) - (spentMap[cat.label] || 0))) }}
                    </template>
                  </span>
                </div>
              </div>

              <!-- Linha de Ações: Editar e Excluir Meta -->
              <div class="cat-card-actions">
                <button
                  type="button"
                  class="cat-action-btn edit"
                  title="Editar Meta"
                  @click.stop="openEditGoal(cat)"
                >
                  <Edit3 :size="13" />
                  <span>Editar Meta</span>
                </button>
                <button
                  type="button"
                  class="cat-action-btn delete"
                  title="Excluir Meta"
                  @click.stop="requestDeleteGoal(cat.label)"
                >
                  <Trash2 :size="13" />
                  <span>Excluir</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Mensagem de Erro se houver -->
          <div v-if="errorMessage" class="error-msg-card">
            {{ errorMessage }}
          </div>

          <!-- Botão de Salvar Estilo Pílula Roxa Nubank -->
          <button
            type="submit"
            class="save-btn"
            :class="{ 'is-saved': isSavedSuccess }"
            :disabled="isSaving"
          >
            <Check v-if="isSavedSuccess" :size="20" />
            <span v-else>{{ isSaving ? 'Salvando...' : 'Salvar Metas de Orçamento' }}</span>
          </button>
        </form>
      </div>
    </div>

    <!-- Submodal: Criar ou Editar Meta & Categoria -->
    <NewBudgetModal
      v-if="isNewGoalOpen"
      :meta-to-edit="metaToEdit"
      @close="isNewGoalOpen = false"
      @created="onGoalSaved"
      @updated="onGoalSaved"
    />

    <!-- Diálogo de Confirmação para Excluir Meta -->
    <ConfirmModal
      v-if="metaToDelete"
      :title="`Excluir Meta '${metaToDelete}'?`"
      message="Esta meta será removida. Os lançamentos vinculados a ela serão preservados e movidos para a categoria 'Outros'."
      confirm-text="Excluir Meta"
      cancel-text="Cancelar"
      :is-danger="true"
      @confirm="confirmDeleteGoal"
      @cancel="cancelDeleteGoal"
    />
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
  max-height: 92vh;
  display: flex;
  flex-direction: column;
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
  flex-shrink: 0;
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.15rem;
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

.modal-scroll-area {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  padding-right: 0.1rem;
}

/* Add Goal Banner */
.add-goal-banner {
  margin-top: 0.85rem;
}

.open-new-goal-btn {
  width: 100%;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.12));
  border: 1px dashed var(--primary-border, rgba(99, 102, 241, 0.4));
  color: var(--color-primary-light, #a5b4fc);
  border-radius: 14px;
  padding: 0.75rem 1rem;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.open-new-goal-btn:hover {
  background: var(--primary-border, rgba(99, 102, 241, 0.22));
  color: #ffffff;
  border-color: var(--color-primary-light, #818cf8);
}

/* Overview Card */
.budget-overview-card {
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 18px;
  padding: 0.9rem 0.95rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  margin-bottom: 1.15rem;
  box-shadow: var(--card-shadow);
}

.overview-col {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.overview-label {
  font-size: 0.65rem;
  color: var(--text-secondary, #8c8c8e);
  font-weight: 700;
  text-transform: uppercase;
}

.overview-val {
  font-size: 0.85rem;
  font-weight: 800;
  color: var(--text-primary, #ffffff);
}

.overview-val.highlight {
  color: var(--color-primary-light, #c084fc);
}

.overview-val.spent {
  color: #fb7185;
}

.overview-val.positive {
  color: #34d399;
}

.overview-val.alert {
  color: #f43f5e;
}

.overview-divider {
  width: 1px;
  height: 28px;
  background: rgba(255, 255, 255, 0.08);
}

/* Category Budget Cards */
.inputs-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

.category-budget-card {
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 16px;
  padding: 0.85rem 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  transition: all 0.2s ease;
  box-shadow: var(--card-shadow);
}

.category-budget-card.is-over {
  background: linear-gradient(135deg, rgba(244, 63, 94, 0.12) 0%, var(--bg-surface, #1c1c1e) 70%);
  border-color: rgba(244, 63, 94, 0.4);
}

.category-budget-card.is-warning {
  border-color: rgba(245, 158, 11, 0.35);
}

.card-main-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  min-width: 0;
}

.cat-info-wrap {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
  flex: 1;
}

.cat-emoji {
  font-size: 1.35rem;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--bg-surface-elevated, #242426);
  display: flex;
  align-items: center;
  justify-content: center;
}

.cat-names {
  display: flex;
  flex-direction: column;
}

.cat-title {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
}

.spent-text {
  font-size: 0.72rem;
  color: var(--text-secondary, #8c8c8e);
}

.input-target-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.2rem;
  width: clamp(96px, 28vw, 128px);
  flex-shrink: 0;
}

.target-label {
  font-size: 0.65rem;
  color: var(--text-secondary, #8c8c8e);
  font-weight: 600;
  text-transform: uppercase;
}

.target-input {
  width: 100%;
  background: var(--bg-surface-elevated, #242426);
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.08));
  border-radius: 10px;
  padding: 0.35rem 0.6rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  text-align: right;
  outline: none;
}

.target-input:focus {
  border-color: var(--color-primary, #6366f1);
}

/* Progress bar */
.progress-bar-wrap {
  width: 100%;
  height: 5px;
  background: var(--bg-surface-elevated, #242426);
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.3s;
}

.fill-danger {
  background: linear-gradient(90deg, #f43f5e, #e11d48);
}

.fill-warning {
  background: linear-gradient(90deg, #f59e0b, #d97706);
}

.fill-normal {
  background: var(--primary-gradient, linear-gradient(90deg, #6366f1, #8b5cf6));
}

/* Bottom info */
.card-bottom-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.74rem;
}

.status-indicator span {
  font-size: 0.66rem;
  font-weight: 700;
  padding: 0.15rem 0.45rem;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.badge-danger {
  background: rgba(244, 63, 94, 0.2);
  color: #fb7185;
}

.badge-warning {
  background: rgba(245, 158, 11, 0.2);
  color: #fbbf24;
}

.badge-normal {
  background: rgba(130, 10, 209, 0.2);
  color: #c084fc;
}

.remaining-indicator {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.remaining-label {
  color: #8c8c8e;
  font-size: 0.7rem;
}

.remaining-val {
  font-weight: 700;
}

.val-ok {
  color: #c084fc;
}

.val-alert {
  color: #fb7185;
  font-weight: 800;
}

/* Ações no Card da Meta */
.cat-card-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 0.55rem;
  padding-top: 0.55rem;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
}

.cat-action-btn {
  background: transparent;
  border: none;
  font-size: 0.72rem;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.3rem 0.55rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.cat-action-btn.edit {
  color: var(--color-primary-light, #a5b4fc);
  background: var(--primary-subtle, rgba(99, 102, 241, 0.12));
}

.cat-action-btn.edit:hover {
  background: var(--primary-border, rgba(99, 102, 241, 0.22));
  color: #ffffff;
}

.cat-action-btn.delete {
  color: #fb7185;
  background: rgba(244, 63, 94, 0.12);
}

.cat-action-btn.delete:hover {
  background: rgba(244, 63, 94, 0.22);
  color: #ffffff;
}

.error-msg-card {
  color: #f43f5e;
  font-size: 0.8rem;
  text-align: center;
  background: rgba(244, 63, 94, 0.12);
  padding: 0.6rem;
  border-radius: 12px;
  margin-bottom: 0.75rem;
}

/* Save button Nubank Purple Pill */
.save-btn {
  padding: 1.05rem;
  border-radius: 999px;
  font-size: 0.95rem;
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

.save-btn:hover {
  filter: brightness(1.1);
}

.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.save-btn.is-saved {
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
