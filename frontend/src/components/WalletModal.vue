<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  X,
  Wallet,
  Smartphone,
  CreditCard,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles,
  Wifi,
  ShieldCheck,
} from 'lucide-vue-next'
import { useTransactions } from '../composables/useTransactions'
import { formatCurrency } from '../utils/formatters'
import type { MobileWallet } from '../types/transaction'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const {
  connectedWallets,
  linkMobileWallet,
  unlinkMobileWallet,
  openNewTransaction,
} = useTransactions()

const isLinkingFormOpen = ref(false)
const selectedType = ref<'google_pay' | 'apple_pay' | 'nubank' | 'picpay' | 'mercado_pago'>('google_pay')
const walletName = ref('')
const cardLastDigits = ref('')
const initialBalance = ref<number | null>(1500)
const isSaving = ref(false)
const isSuccess = ref(false)

// Detecção do ecossistema do celular
const detectedSystem = ref<{ os: string; suggestedWallet: 'google_pay' | 'apple_pay' }>({
  os: 'Android / Celular',
  suggestedWallet: 'google_pay',
})

const hasPaymentRequestSupport = ref(false)

onMounted(() => {
  const ua = navigator.userAgent.toLowerCase()
  if (/iphone|ipad|ipod|macintosh/.test(ua)) {
    detectedSystem.value = { os: 'iOS (Apple)', suggestedWallet: 'apple_pay' }
    selectedType.value = 'apple_pay'
    walletName.value = 'Apple Wallet (iPhone)'
  } else {
    detectedSystem.value = { os: 'Android', suggestedWallet: 'google_pay' }
    selectedType.value = 'google_pay'
    walletName.value = 'Google Wallet (Celular)'
  }

  if (typeof window !== 'undefined' && 'PaymentRequest' in window) {
    hasPaymentRequestSupport.value = true
  }
})

const WALLET_TYPES = [
  { id: 'google_pay', name: 'Google Wallet', emoji: '📱', color: '#4285f4' },
  { id: 'apple_pay', name: 'Apple Wallet', emoji: '🍎', color: '#111827' },
  { id: 'nubank', name: 'Nubank Pay', emoji: '💜', color: '#820ad1' },
  { id: 'picpay', name: 'PicPay', emoji: '💚', color: '#11c76f' },
  { id: 'mercado_pago', name: 'Mercado Pago', emoji: '💙', color: '#009ee3' },
]

async function handleLinkWallet() {
  if (!walletName.value.trim()) {
    walletName.value = selectedType.value === 'apple_pay' ? 'Apple Wallet' : 'Google Wallet'
  }

  isSaving.value = true
  try {
    await linkMobileWallet({
      walletName: walletName.value.trim(),
      walletType: selectedType.value,
      cardLastDigits: cardLastDigits.value.slice(-4) || '8842',
      holderName: 'Usuário',
      balance: Number(initialBalance.value) || 0,
    })

    isSuccess.value = true
    setTimeout(() => {
      isSuccess.value = false
      isLinkingFormOpen.value = false
    }, 450)
  } finally {
    isSaving.value = false
  }
}

function handleQuickExpense(wallet: MobileWallet) {
  emit('close')
  openNewTransaction()
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="bottom-sheet" role="dialog" aria-modal="true">
      <div class="drag-handle" @click="emit('close')"></div>

      <!-- Header -->
      <div class="sheet-header">
        <div class="header-title-wrap">
          <div class="icon-badge">
            <Smartphone :size="20" />
          </div>
          <div>
            <h3>Carteira do Celular</h3>
            <p>Vincule Google Wallet, Apple Pay e carteiras digitais</p>
          </div>
        </div>
        <button class="close-btn" @click="emit('close')">
          <X :size="20" />
        </button>
      </div>

      <!-- Banner de Compatibilidade do Smartphone -->
      <div class="system-detected-banner">
        <div class="sys-badge">
          <Wifi :size="13" />
          <span>Dispositivo: {{ detectedSystem.os }}</span>
        </div>
        <div class="security-badge">
          <ShieldCheck :size="13" />
          <span>NFC & Web Pay Ativo</span>
        </div>
      </div>

      <!-- Lista de Carteiras Conectadas -->
      <div v-if="connectedWallets.length > 0" class="wallets-list">
        <div
          v-for="w in connectedWallets"
          :key="w.id"
          class="digital-card"
          :class="w.walletType"
        >
          <div class="card-top">
            <div class="card-brand">
              <span class="card-emoji">
                {{ WALLET_TYPES.find(t => t.id === w.walletType)?.emoji || '💳' }}
              </span>
              <span class="card-name">{{ w.walletName }}</span>
            </div>
            <span class="connected-badge">
              <span class="pulse-dot"></span>
              Vinculada
            </span>
          </div>

          <div class="card-chip-row">
            <div class="sim-chip"></div>
            <Wifi :size="18" class="contactless-icon" />
          </div>

          <div class="card-bottom">
            <div class="card-number">
              •••• •••• •••• {{ w.cardLastDigits || '8842' }}
            </div>
            <div class="card-footer-info">
              <div class="holder-info">
                <span class="holder-label">TITULAR</span>
                <span class="holder-val">{{ w.holderName || 'USUÁRIO' }}</span>
              </div>
              <div class="balance-info">
                <span class="balance-label">LIMITE / SALDO</span>
                <span class="balance-val">{{ formatCurrency(w.balance || 0) }}</span>
              </div>
            </div>
          </div>

          <div class="card-actions-bar">
            <button
              type="button"
              class="quick-pay-btn"
              @click="handleQuickExpense(w)"
            >
              <Plus :size="14" />
              <span>Novo Gasto com esta Carteira</span>
            </button>
            <button
              type="button"
              class="unlink-btn"
              title="Desvincular Carteira"
              @click="unlinkMobileWallet(w.id)"
            >
              <Trash2 :size="14" />
            </button>
          </div>
        </div>
      </div>

      <!-- Empty State quando nenhuma carteira estiver conectada -->
      <div v-else-if="!isLinkingFormOpen" class="empty-wallet-card">
        <div class="empty-icon-circle">
          <Wallet :size="28" />
        </div>
        <h4>Nenhuma carteira móvel vinculada</h4>
        <p>
          Vincule o <strong>Google Wallet</strong> ou <strong>Apple Pay</strong> do seu smartphone para agilizar seus lançamentos financeiros.
        </p>
        <button
          type="button"
          class="open-link-btn"
          @click="isLinkingFormOpen = true"
        >
          <Plus :size="16" />
          <span>Vincular Carteira do Celular</span>
        </button>
      </div>

      <!-- Formulário de Vinculação -->
      <div v-if="isLinkingFormOpen" class="linking-form-card">
        <div class="form-title-row">
          <h4>Vincular Nova Carteira Móvel</h4>
          <button type="button" class="cancel-link-btn" @click="isLinkingFormOpen = false">Cancelar</button>
        </div>

        <!-- Seletor do Tipo de Carteira -->
        <div class="types-selector-grid">
          <button
            v-for="t in WALLET_TYPES"
            :key="t.id"
            type="button"
            class="type-select-btn"
            :class="{ active: selectedType === t.id }"
            @click="selectedType = t.id as any"
          >
            <span class="type-emoji">{{ t.emoji }}</span>
            <span class="type-name">{{ t.name }}</span>
          </button>
        </div>

        <div class="form-inputs">
          <div class="input-row">
            <label>Identificação / Apelido</label>
            <input
              v-model="walletName"
              type="text"
              class="clean-input"
              placeholder="Ex: Celular Principal, Nubank Conta..."
            />
          </div>

          <div class="input-row">
            <label>Últimos 4 Dígitos do Cartão Cadastrado</label>
            <input
              v-model="cardLastDigits"
              type="text"
              maxlength="4"
              class="clean-input"
              placeholder="Ex: 4821"
            />
          </div>

          <div class="input-row">
            <label>Saldo ou Limite para Acompanhamento (R$)</label>
            <input
              v-model.number="initialBalance"
              type="number"
              step="any"
              class="clean-input"
              placeholder="1500,00"
            />
          </div>
        </div>

        <button
          type="button"
          class="confirm-link-btn"
          :class="{ 'is-done': isSuccess }"
          :disabled="isSaving"
          @click="handleLinkWallet"
        >
          <CheckCircle2 v-if="isSuccess" :size="18" />
          <span v-else>{{ isSaving ? 'Vinculando...' : 'Confirmar e Vincular Carteira' }}</span>
        </button>
      </div>

      <!-- Botão para adicionar mais carteiras se já houver uma conectada -->
      <button
        v-if="connectedWallets.length > 0 && !isLinkingFormOpen"
        type="button"
        class="add-another-wallet-btn"
        @click="isLinkingFormOpen = true"
      >
        <Plus :size="16" />
        <span>Vincular Outra Carteira</span>
      </button>
    </div>
  </div>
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
  background: var(--bg-modal, #121214);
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
  margin-bottom: 1.1rem;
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
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #3b82f6));
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px var(--primary-glow, rgba(99, 102, 241, 0.4));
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

/* Banner de Compatibilidade */
.system-detected-banner {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 14px;
  padding: 0.6rem 0.85rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
  margin-bottom: 1.15rem;
}

.sys-badge,
.security-badge {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: #a1a1aa;
}

.security-badge {
  color: #34d399;
}

/* Digital NFC Cards */
.wallets-list {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  margin-bottom: 1.15rem;
}

.digital-card {
  border-radius: 20px;
  padding: 1.25rem;
  position: relative;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.5);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.digital-card.google_pay {
  background: linear-gradient(135deg, #1e3a8a 0%, #1e1b4b 100%);
  border: 1px solid rgba(59, 130, 246, 0.35);
}

.digital-card.apple_pay {
  background: linear-gradient(135deg, #27272a 0%, #09090b 100%);
  border: 1px solid rgba(255, 255, 255, 0.15);
}

.digital-card.nubank {
  background: linear-gradient(135deg, #581c87 0%, #2e1065 100%);
  border: 1px solid rgba(168, 85, 247, 0.35);
}

.digital-card.picpay {
  background: linear-gradient(135deg, #065f46 0%, #022c22 100%);
  border: 1px solid rgba(52, 211, 153, 0.35);
}

.digital-card.mercado_pago {
  background: linear-gradient(135deg, #0369a1 0%, #082f49 100%);
  border: 1px solid rgba(56, 189, 248, 0.35);
}

.card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-brand {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.card-emoji {
  font-size: 1.3rem;
}

.card-name {
  font-size: 0.95rem;
  font-weight: 700;
  color: #ffffff;
}

.connected-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: rgba(16, 185, 129, 0.15);
  color: #34d399;
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34d399;
}

.card-chip-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.sim-chip {
  width: 38px;
  height: 28px;
  border-radius: 6px;
  background: linear-gradient(135deg, #fbbf24 0%, #d97706 100%);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.contactless-icon {
  color: rgba(255, 255, 255, 0.6);
  transform: rotate(90deg);
}

.card-number {
  font-family: monospace;
  font-size: 1.05rem;
  letter-spacing: 0.15em;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 0.5rem;
}

.card-footer-info {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
}

.holder-label,
.balance-label {
  font-size: 0.62rem;
  color: rgba(255, 255, 255, 0.5);
  display: block;
}

.holder-val,
.balance-val {
  font-size: 0.85rem;
  font-weight: 700;
  color: #ffffff;
}

.card-actions-bar {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-top: 0.35rem;
  padding-top: 0.75rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.quick-pay-btn {
  flex: 1;
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  border: none;
  border-radius: 10px;
  padding: 0.5rem 0.85rem;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  transition: all 0.2s;
}

.quick-pay-btn:hover {
  background: rgba(255, 255, 255, 0.22);
}

.unlink-btn {
  background: rgba(244, 63, 94, 0.15);
  color: #fb7185;
  border: none;
  border-radius: 10px;
  padding: 0.5rem 0.75rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.unlink-btn:hover {
  background: rgba(244, 63, 94, 0.25);
}

/* Empty State */
.empty-wallet-card {
  text-align: center;
  padding: 2.2rem 1.5rem;
  background: var(--card-tinted-bg, #18181b);
  border-radius: 20px;
  border: 1px dashed var(--card-border, rgba(255, 255, 255, 0.1));
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
}

.empty-icon-circle {
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.15));
  color: var(--color-primary-light, #818cf8);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.35rem;
}

.empty-wallet-card h4 {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

.empty-wallet-card p {
  font-size: 0.8rem;
  color: var(--text-secondary, #8e8e93);
  line-height: 1.45;
  margin: 0 0 0.8rem;
  max-width: 280px;
}

.empty-wallet-card strong {
  color: var(--text-primary, #ffffff);
}

.open-link-btn {
  background: var(--color-primary, #6366f1);
  color: #ffffff;
  border: none;
  border-radius: 14px;
  padding: 0.75rem 1.25rem;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  transition: all 0.2s;
}

.open-link-btn:hover {
  filter: brightness(1.1);
}

/* Linking Form */
.linking-form-card {
  background: var(--card-tinted-bg, #18181b);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.08));
  border-radius: 20px;
  padding: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.form-title-row h4 {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

.cancel-link-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary, #8e8e93);
  font-size: 0.75rem;
  cursor: pointer;
}

.types-selector-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

@media (min-width: 360px) {
  .types-selector-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.type-select-btn {
  background: var(--bg-surface-elevated, #242426);
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.06));
  border-radius: 12px;
  padding: 0.6rem 0.4rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  cursor: pointer;
  transition: all 0.2s;
}

.type-select-btn.active {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  border-color: var(--color-primary-light, #818cf8);
}

.type-emoji {
  font-size: 1.2rem;
}

.type-name {
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--text-primary, #ffffff);
}

.form-inputs {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.input-row {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.input-row label {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-secondary, #8e8e93);
}

.clean-input {
  background: var(--bg-surface-elevated, #242426);
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.06));
  border-radius: 12px;
  padding: 0.65rem 0.85rem;
  color: var(--text-primary, #ffffff);
  font-size: 0.88rem;
  outline: none;
}

.confirm-link-btn {
  background: var(--color-primary, #6366f1);
  color: #ffffff;
  border: none;
  border-radius: 14px;
  padding: 0.85rem;
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.confirm-link-btn:hover {
  background: #4f46e5;
}

.confirm-link-btn.is-done {
  background: #10b981;
}

.add-another-wallet-btn {
  width: 100%;
  background: rgba(255, 255, 255, 0.05);
  border: 1px dashed rgba(255, 255, 255, 0.15);
  color: #a1a1aa;
  border-radius: 14px;
  padding: 0.75rem;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  transition: all 0.2s;
}

.add-another-wallet-btn:hover {
  background: rgba(255, 255, 255, 0.09);
  color: #ffffff;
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
