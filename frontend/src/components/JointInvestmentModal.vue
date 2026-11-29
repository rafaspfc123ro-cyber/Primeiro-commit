<script setup lang="ts">
import { ref, computed } from 'vue'
import { X, PlusCircle, ArrowDownCircle, Lock, Wallet, Layers } from 'lucide-vue-next'
import {
  splitJointAmount,
  useJointAccount,
  type JointEntryKind,
  type JointBucketTarget,
} from '../composables/useJointAccount'
import { useAuth } from '../composables/useAuth'
import { formatCurrency } from '../utils/formatters'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const { freeBalance, lockedBalance, addInvestment, withdrawFromJoint } = useJointAccount()
const { currentUserName } = useAuth()

const mode = ref<JointEntryKind>('deposit')
const withdrawTarget = ref<JointBucketTarget>('free')
const amountInput = ref('')
const description = ref('')
const date = ref(new Date().toISOString().slice(0, 10))
const errorMsg = ref('')

const parsedAmount = computed(() => {
  const normalized = amountInput.value.replace(',', '.')
  const num = Number.parseFloat(normalized)
  return Number.isFinite(num) && num > 0 ? num : 0
})

const splitPreview = computed(() => splitJointAmount(parsedAmount.value))

const selectedAvailable = computed(() =>
  withdrawTarget.value === 'free' ? freeBalance.value : lockedBalance.value
)

const remainingAfterWithdraw = computed(() =>
  Math.max(0, Math.round((selectedAvailable.value - parsedAmount.value) * 100) / 100)
)

function closeAndResetViewport() {
  if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
    document.activeElement.blur()
  }
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: window.scrollY, left: 0 })
  }
  emit('close')
}

async function handleSubmit() {
  errorMsg.value = ''
  if (parsedAmount.value <= 0) {
    errorMsg.value = 'Informe um valor maior que zero.'
    return
  }

  if (mode.value === 'deposit') {
    await addInvestment(parsedAmount.value, description.value, date.value, currentUserName.value)
    closeAndResetViewport()
    return
  }

  const res = await withdrawFromJoint(
    parsedAmount.value,
    withdrawTarget.value,
    description.value,
    date.value,
    currentUserName.value
  )
  if (!res.ok) {
    errorMsg.value = res.error || 'Não foi possível registrar a saída.'
    return
  }
  closeAndResetViewport()
}
</script>

<template>
  <div class="modal-backdrop" @click.self="closeAndResetViewport">
    <div class="bottom-sheet" role="dialog" aria-modal="true" aria-label="Movimentação Conta Conjunta">
      <div class="sheet-handle"></div>

      <div class="sheet-header">
        <div>
          <h3>{{ mode === 'deposit' ? 'Novo Valor Investido' : 'Registrar Saída' }}</h3>
          <p>
            {{
              mode === 'deposit'
                ? 'Separação automática: 30% Livre / 70% Não Mexer'
                : 'Escolha de qual saldo deseja retirar o valor'
            }}
          </p>
        </div>
        <button type="button" class="close-btn" @click="closeAndResetViewport" title="Fechar">
          <X :size="18" />
        </button>
      </div>

      <!-- Alternar entre Entrada e Saída -->
      <div class="mode-tabs">
        <button
          type="button"
          class="mode-tab"
          :class="{ active: mode === 'deposit' }"
          @click="mode = 'deposit'; errorMsg = ''"
        >
          <PlusCircle :size="15" />
          <span>Entrada (30/70)</span>
        </button>
        <button
          type="button"
          class="mode-tab withdraw-tab"
          :class="{ active: mode === 'withdraw' }"
          @click="mode = 'withdraw'; errorMsg = ''"
        >
          <ArrowDownCircle :size="15" />
          <span>Saída</span>
        </button>
      </div>

      <form class="sheet-form" @submit.prevent="handleSubmit">
        <div v-if="errorMsg" class="form-error">
          {{ errorMsg }}
        </div>

        <!-- Seletor de origem da saída -->
        <div v-if="mode === 'withdraw'" class="target-selector">
          <button
            type="button"
            class="target-btn"
            :class="{ active: withdrawTarget === 'free' }"
            @click="withdrawTarget = 'free'; errorMsg = ''"
          >
            <div class="target-top">
              <Wallet :size="14" />
              <span>Saldo Livre</span>
            </div>
            <strong>{{ formatCurrency(freeBalance) }}</strong>
          </button>

          <button
            type="button"
            class="target-btn"
            :class="{ active: withdrawTarget === 'locked' }"
            @click="withdrawTarget = 'locked'; errorMsg = ''"
          >
            <div class="target-top">
              <Lock :size="14" />
              <span>Saldo Não Mexer</span>
            </div>
            <strong>{{ formatCurrency(lockedBalance) }}</strong>
          </button>
        </div>

        <div class="field-group">
          <label for="joint-amount">
            {{ mode === 'deposit' ? 'Valor Investido (R$)' : 'Valor da Saída (R$)' }}
          </label>
          <input
            id="joint-amount"
            v-model="amountInput"
            type="text"
            inputmode="decimal"
            placeholder="0,00"
            required
          />
        </div>

        <!-- Prévia da divisão 30% / 70% na Entrada -->
        <div v-if="mode === 'deposit'" class="split-preview-card">
          <div class="preview-row">
            <span class="preview-label">
              <Wallet :size="14" /> Saldo Livre (30%)
            </span>
            <strong class="preview-val free">{{ formatCurrency(splitPreview.freeAmount) }}</strong>
          </div>
          <div class="preview-row">
            <span class="preview-label">
              <Lock :size="14" /> Saldo Não Mexer (70%)
            </span>
            <strong class="preview-val locked">{{ formatCurrency(splitPreview.lockedAmount) }}</strong>
          </div>
          <div class="preview-divider"></div>
          <div class="preview-row total">
            <span class="preview-label">
              <Layers :size="14" /> Total Geral
            </span>
            <strong class="preview-val">{{ formatCurrency(parsedAmount) }}</strong>
          </div>
        </div>

        <!-- Prévia da retirada na Saída -->
        <div v-else class="split-preview-card">
          <div class="preview-row">
            <span class="preview-label">
              Disponível ({{ withdrawTarget === 'free' ? 'Saldo Livre' : 'Não Mexer' }})
            </span>
            <strong class="preview-val">{{ formatCurrency(selectedAvailable) }}</strong>
          </div>
          <div class="preview-row">
            <span class="preview-label">Restará após saída</span>
            <strong
              class="preview-val"
              :class="parsedAmount > selectedAvailable ? 'danger' : 'free'"
            >
              {{ formatCurrency(remainingAfterWithdraw) }}
            </strong>
          </div>
        </div>

        <div class="field-group">
          <label for="joint-desc">Descrição (opcional)</label>
          <input
            id="joint-desc"
            v-model="description"
            type="text"
            :placeholder="mode === 'deposit' ? 'Descrição do aporte' : 'Descrição da saída'"
          />
        </div>

        <div class="field-group">
          <label for="joint-date">Data</label>
          <input
            id="joint-date"
            v-model="date"
            type="date"
          />
        </div>

        <button type="submit" class="submit-btn" :class="{ withdraw: mode === 'withdraw' }">
          <ArrowDownCircle v-if="mode === 'withdraw'" :size="18" />
          <PlusCircle v-else :size="18" />
          <span>{{ mode === 'deposit' ? 'Adicionar Investimento' : 'Confirmar Saída' }}</span>
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  backdrop-filter: blur(6px);
  z-index: 80;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.bottom-sheet {
  width: 100%;
  max-width: 460px;
  max-height: 92dvh;
  overflow-y: auto;
  background: var(--bg-modal, #0b0a18);
  border-top: 1px solid var(--card-border);
  border-radius: 24px 24px 0 0;
  padding: 0.75rem 1.25rem calc(1.5rem + var(--sab));
  box-shadow: 0 -12px 40px rgba(0, 0, 0, 0.5);
}

.sheet-handle {
  width: 40px;
  height: 4px;
  border-radius: 999px;
  background: var(--border-subtle);
  margin: 0 auto 0.9rem;
}

.sheet-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 0.85rem;
}

.sheet-header h3 {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--text-primary);
}

.sheet-header p {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-top: 0.15rem;
}

.close-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--bg-surface-elevated);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.mode-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  margin-bottom: 0.9rem;
  background: var(--bg-row-subtle);
  padding: 0.3rem;
  border-radius: 14px;
  border: 1px solid var(--border-subtle);
}

.mode-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.55rem 0.6rem;
  border-radius: 10px;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-secondary);
  transition: all 0.2s;
}

.mode-tab.active {
  background: var(--primary-gradient);
  color: #ffffff;
}

.mode-tab.withdraw-tab.active {
  background: linear-gradient(135deg, #e11d48, #f43f5e);
  color: #ffffff;
}

.target-selector {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}

.target-btn {
  padding: 0.7rem 0.75rem;
  border-radius: 14px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.25rem;
  text-align: left;
  transition: border-color 0.2s, background 0.2s;
}

.target-btn.active {
  border-color: var(--color-primary);
  background: var(--primary-subtle);
}

.target-top {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.target-btn strong {
  font-size: 0.9rem;
  font-weight: 800;
  color: var(--text-primary);
}

.sheet-form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.form-error {
  background: var(--color-danger-bg);
  color: var(--color-danger);
  font-size: 0.78rem;
  font-weight: 600;
  padding: 0.6rem 0.85rem;
  border-radius: 12px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field-group label {
  font-size: 0.76rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.field-group input {
  width: 100%;
  min-width: 0;
  padding: 0.72rem 0.85rem;
  border-radius: 12px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: 1rem;
  outline: none;
}

.field-group input:focus {
  border-color: var(--color-primary);
}

.split-preview-card {
  background: var(--bg-row-subtle);
  border: 1px solid var(--primary-border);
  border-radius: 16px;
  padding: 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.preview-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.82rem;
}

.preview-label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--text-secondary);
  font-weight: 600;
}

.preview-val {
  font-weight: 800;
  color: var(--text-primary);
}

.preview-val.free {
  color: var(--color-success);
}

.preview-val.locked {
  color: #fbbf24;
}

.preview-val.danger {
  color: var(--color-danger);
}

.preview-divider {
  height: 1px;
  background: var(--border-subtle);
}

.submit-btn {
  margin-top: 0.25rem;
  width: 100%;
  padding: 0.88rem 1rem;
  border-radius: 14px;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  color: #ffffff;
  font-weight: 700;
  font-size: 0.92rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  box-shadow: 0 8px 20px var(--primary-glow);
}

.submit-btn.withdraw {
  background: linear-gradient(135deg, #e11d48, #f43f5e);
  box-shadow: 0 8px 20px rgba(244, 63, 94, 0.35);
}
</style>
