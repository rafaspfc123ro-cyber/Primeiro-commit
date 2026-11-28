<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import {
  TrendingUp,
  TrendingDown,
  PlusCircle,
  FileText,
  DollarSign,
  Calendar,
  Tag,
  AlertCircle,
  Sparkles,
  StickyNote,
} from 'lucide-vue-next'
import type { Transaction, TransactionCategory, TransactionType } from '../types/transaction'
import { useTransactions } from '../composables/useTransactions'

const emit = defineEmits<{
  (e: 'add', transaction: Omit<Transaction, 'id'>): void
}>()

const { dynamicCategories } = useTransactions()

const today = new Date().toISOString().slice(0, 10)

const description = ref('')
const note = ref('')
const amount = ref<number | null>(null)
const type = ref<TransactionType>('despesa')
const category = ref<TransactionCategory>('Alimentação')
const date = ref(today)
const errorMessage = ref('')
const isSuccessAnimated = ref(false)

// Categorias disponíveis filtradas: na opção entrada, APENAS Salário e Investimentos
const availableCategories = computed(() => {
  if (type.value === 'receita') {
    const allowed = ['Salário', 'Investimentos']
    return dynamicCategories.value.filter((cat) => allowed.includes(cat.label))
  }
  return dynamicCategories.value.filter((cat) => cat.label !== 'Salário' && cat.label !== 'Investimentos')
})

watch(type, (newType) => {
  if (newType === 'receita') {
    if (category.value !== 'Salário' && category.value !== 'Investimentos') {
      category.value = 'Salário'
    }
  } else {
    if (category.value === 'Salário' || category.value === 'Investimentos') {
      category.value = 'Alimentação'
    }
  }
})

function handleSubmit() {
  errorMessage.value = ''

  if (!description.value.trim()) {
    errorMessage.value = 'Por favor, informe uma descrição detalhada.'
    return
  }

  if (!amount.value || amount.value <= 0) {
    errorMessage.value = 'Informe um valor válido maior que R$ 0,00.'
    return
  }

  if (!date.value) {
    errorMessage.value = 'Por favor, selecione uma data válida.'
    return
  }

  const cleanDesc = description.value.trim()
  const finalDescription = note.value.trim() && !cleanDesc.includes(note.value.trim())
    ? `${cleanDesc} • ${note.value.trim()}`
    : cleanDesc

  emit('add', {
    description: finalDescription,
    amount: Number(amount.value),
    type: type.value,
    category: category.value,
    date: date.value,
  })

  // Feedback visual de sucesso
  isSuccessAnimated.value = true
  setTimeout(() => {
    isSuccessAnimated.value = false
  }, 1200)

  // Limpar campos
  description.value = ''
  note.value = ''
  amount.value = null
  date.value = today
}
</script>

<template>
  <div class="form-card" :class="{ 'submitted-pulse': isSuccessAnimated }">
    <div class="card-header">
      <div class="header-icon">
        <Sparkles :size="20" class="sparkle-icon" />
      </div>
      <div>
        <h3 class="form-title">Nova Transação</h3>
        <p class="form-subtitle">Cadastre receitas e despesas instantaneamente</p>
      </div>
    </div>

    <form @submit.prevent="handleSubmit" class="transaction-form">
      <!-- Seletor de Tipo (Receita / Despesa) em Estilo Modern Segmented Toggle -->
      <div class="type-selector">
        <button
          type="button"
          class="type-btn income-btn"
          :class="{ active: type === 'receita' }"
          @click="type = 'receita'"
        >
          <TrendingUp :size="18" :stroke-width="2.2" />
          <span>Receita</span>
        </button>
        <button
          type="button"
          class="type-btn expense-btn"
          :class="{ active: type === 'despesa' }"
          @click="type = 'despesa'"
        >
          <TrendingDown :size="18" :stroke-width="2.2" />
          <span>Despesa</span>
        </button>
      </div>

      <!-- Descrição -->
      <div class="form-group">
        <label for="desc">
          <FileText :size="14" class="field-icon" />
          Descrição
        </label>
        <div class="input-wrapper">
          <input
            id="desc"
            v-model="description"
            type="text"
            placeholder="Ex: Aluguel, Supermercado, Salário..."
            required
          />
        </div>
      </div>

      <!-- Valor e Data -->
      <div class="form-row">
        <div class="form-group">
          <label for="val">
            <DollarSign :size="14" class="field-icon" />
            Valor (R$)
          </label>
          <div class="input-wrapper">
            <input
              id="val"
              v-model.number="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0,00"
              required
            />
          </div>
        </div>

        <div class="form-group">
          <label for="dt">
            <Calendar :size="14" class="field-icon" />
            Data
          </label>
          <div class="input-wrapper">
            <input id="dt" v-model="date" type="date" required />
          </div>
        </div>
      </div>

      <!-- Categoria (Opção de entrada mostra apenas Salário e Investimentos) -->
      <div class="form-group">
        <label for="cat">
          <Tag :size="14" class="field-icon" />
          Categoria {{ type === 'receita' ? '(Entrada)' : '(Saída)' }}
        </label>
        <div class="input-wrapper">
          <select id="cat" v-model="category">
            <option v-for="cat in availableCategories" :key="cat.label" :value="cat.label">
              {{ cat.emoji }} {{ cat.label }}
            </option>
          </select>
        </div>
      </div>

      <!-- Nota / Observação (Opcional) -->
      <div class="form-group">
        <label for="note">
          <StickyNote :size="14" class="field-icon" />
          Nota / Observação (Opcional)
        </label>
        <div class="input-wrapper">
          <input
            id="note"
            v-model="note"
            type="text"
            placeholder="Ex: Fatura adiantada, compra parcelada..."
          />
        </div>
      </div>

      <!-- Mensagem de Erro com Animação -->
      <transition name="fade">
        <div v-if="errorMessage" class="error-msg">
          <AlertCircle :size="16" />
          <span>{{ errorMessage }}</span>
        </div>
      </transition>

      <!-- Botão Submeter -->
      <button
        type="submit"
        class="submit-btn"
        :class="[type, { 'btn-success': isSuccessAnimated }]"
      >
        <PlusCircle :size="18" :stroke-width="2.2" />
        <span>{{ isSuccessAnimated ? 'Lançamento Adicionado!' : `Adicionar ${type === 'receita' ? 'Receita' : 'Despesa'}` }}</span>
      </button>
    </form>
  </div>
</template>

<style scoped>
.form-card {
  background: #ffffff;
  border-radius: 16px;
  padding: 1.6rem;
  box-shadow: 0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 6px -1px rgba(15, 23, 42, 0.02);
  border: 1px solid rgba(226, 232, 240, 0.8);
  transition: all 0.3s ease;
}

.submitted-pulse {
  animation: glowSuccess 1s ease-out;
}

@keyframes glowSuccess {
  0% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4);
  }
  50% {
    box-shadow: 0 0 0 10px rgba(16, 185, 129, 0);
  }
  100% {
    box-shadow: 0 4px 20px -2px rgba(15, 23, 42, 0.05);
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  margin-bottom: 1.5rem;
}

.header-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  color: #3b82f6;
}

.form-title {
  font-size: 1.15rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.01em;
  margin: 0;
}

.form-subtitle {
  font-size: 0.78rem;
  color: #64748b;
  margin-top: 0.15rem;
}

.transaction-form {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

/* Modern Segmented Selector */
.type-selector {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
  background: #f1f5f9;
  padding: 0.35rem;
  border-radius: 12px;
}

.type-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.7rem;
  border-radius: 9px;
  border: none;
  background: transparent;
  color: #64748b;
  font-weight: 600;
  font-size: 0.88rem;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.type-btn:hover:not(.active) {
  color: #1e293b;
  background: rgba(255, 255, 255, 0.6);
}

.type-btn.income-btn.active {
  background: #ffffff;
  color: #059669;
  box-shadow: 0 3px 10px rgba(16, 185, 129, 0.18), 0 1px 3px rgba(0, 0, 0, 0.05);
}

.type-btn.expense-btn.active {
  background: #ffffff;
  color: #e11d48;
  box-shadow: 0 3px 10px rgba(244, 63, 94, 0.18), 0 1px 3px rgba(0, 0, 0, 0.05);
}

.form-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.85rem;
}

@media (min-width: 480px) {
  .form-row {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-group label {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.82rem;
  font-weight: 600;
  color: #475569;
}

.field-icon {
  color: #94a3b8;
}

.input-wrapper input,
.input-wrapper select {
  width: 100%;
  padding: 0.72rem 0.95rem;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  font-size: 0.92rem;
  color: #0f172a;
  background: #ffffff;
  outline: none;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-sizing: border-box;
}

.input-wrapper input:hover,
.input-wrapper select:hover {
  border-color: #94a3b8;
}

.input-wrapper input:focus,
.input-wrapper select:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.16);
}

.error-msg {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.83rem;
  font-weight: 500;
  color: #e11d48;
  background: #fff1f2;
  border: 1px solid #ffe4e6;
  padding: 0.65rem 0.85rem;
  border-radius: 10px;
}

.submit-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  padding: 0.85rem 1.25rem;
  border-radius: 11px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #ffffff;
  border: none;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  margin-top: 0.4rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.submit-btn:active {
  transform: scale(0.98);
}

.submit-btn.receita {
  background: linear-gradient(135deg, #10b981, #059669);
  box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35);
}

.submit-btn.receita:hover {
  background: linear-gradient(135deg, #059669, #047857);
  box-shadow: 0 6px 18px rgba(16, 185, 129, 0.45);
  transform: translateY(-1px);
}

.submit-btn.despesa {
  background: linear-gradient(135deg, #f43f5e, #e11d48);
  box-shadow: 0 4px 14px rgba(244, 63, 94, 0.35);
}

.submit-btn.despesa:hover {
  background: linear-gradient(135deg, #e11d48, #be123c);
  box-shadow: 0 6px 18px rgba(244, 63, 94, 0.45);
  transform: translateY(-1px);
}

.submit-btn.btn-success {
  background: linear-gradient(135deg, #059669, #047857);
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: all 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
