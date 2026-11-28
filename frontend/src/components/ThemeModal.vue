<script setup lang="ts">
import { X, Moon, Sun, Zap, Check, Palette, TrendingUp } from 'lucide-vue-next'
import { useTheme, type ThemeMode } from '../composables/useTheme'
import { useTransactions } from '../composables/useTransactions'
import { formatCurrency } from '../utils/formatters'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const { currentMode, currentScaleId, currentScale, balanceScales, setMode } = useTheme()
const { balance } = useTransactions()

function handleSelectMode(m: ThemeMode) {
  setMode(m)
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
            <Palette :size="20" />
          </div>
          <div>
            <h3>Aparência & Escala de Saldo</h3>
            <p>A cor do app muda automaticamente pela Sobra (Conta)</p>
          </div>
        </div>
        <button class="close-btn" @click="emit('close')">
          <X :size="20" />
        </button>
      </div>

      <div class="theme-content">
        <!-- 1. Modo de Luz / Fundo -->
        <div class="section-box">
          <span class="section-title">Modo de Exibição</span>
          <div class="modes-grid">
            <!-- Escuro -->
            <button
              type="button"
              class="mode-card"
              :class="{ active: currentMode === 'dark' }"
              @click="handleSelectMode('dark')"
            >
              <div class="mode-icon-wrap dark">
                <Moon :size="20" />
              </div>
              <div class="mode-info">
                <span class="mode-name">Escuro</span>
                <span class="mode-desc">Dark FinTech</span>
              </div>
              <div v-if="currentMode === 'dark'" class="active-check">
                <Check :size="14" />
              </div>
            </button>

            <!-- AMOLED -->
            <button
              type="button"
              class="mode-card"
              :class="{ active: currentMode === 'amoled' }"
              @click="handleSelectMode('amoled')"
            >
              <div class="mode-icon-wrap amoled">
                <Zap :size="20" />
              </div>
              <div class="mode-info">
                <span class="mode-name">AMOLED</span>
                <span class="mode-desc">Preto Puro</span>
              </div>
              <div v-if="currentMode === 'amoled'" class="active-check">
                <Check :size="14" />
              </div>
            </button>

            <!-- Claro -->
            <button
              type="button"
              class="mode-card"
              :class="{ active: currentMode === 'light' }"
              @click="handleSelectMode('light')"
            >
              <div class="mode-icon-wrap light">
                <Sun :size="20" />
              </div>
              <div class="mode-info">
                <span class="mode-name">Claro</span>
                <span class="mode-desc">Light Clean</span>
              </div>
              <div v-if="currentMode === 'light'" class="active-check">
                <Check :size="14" />
              </div>
            </button>
          </div>
        </div>

        <!-- 2. Escala Automática por Sobra (Conta) -->
        <div class="section-box">
          <div class="scale-header-row">
            <span class="section-title">Escala por Sobra (Conta)</span>
            <span class="current-balance-pill">
              <TrendingUp :size="12" />
              {{ formatCurrency(balance) }}
            </span>
          </div>

          <div class="scales-list">
            <div
              v-for="scale in balanceScales"
              :key="scale.id"
              class="scale-row"
              :class="{ active: currentScaleId === scale.id }"
            >
              <div class="scale-left">
                <div class="color-preview" :style="{ background: scale.gradient }">
                  <Check v-if="currentScaleId === scale.id" :size="14" class="check-icon" />
                </div>
                <div class="scale-info">
                  <span class="scale-name">{{ scale.name }}</span>
                  <span class="scale-range">{{ scale.rangeLabel }}</span>
                </div>
              </div>
              <span v-if="currentScaleId === scale.id" class="active-scale-badge">
                {{ currentScale.badgeLabel }}
              </span>
            </div>
          </div>
        </div>

        <!-- Botão Concluir -->
        <button type="button" class="done-btn" @click="emit('close')">
          Concluir
        </button>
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
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  color: var(--color-primary, #818cf8);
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

.theme-content {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.section-box {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.section-title {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-secondary, #8c8c8e);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.scale-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.current-balance-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  background: var(--primary-subtle);
  color: var(--color-primary);
  border: 1px solid var(--primary-border);
}

/* Modes Grid */
.modes-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
}

@media (min-width: 360px) {
  .modes-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 0.55rem;
  }
}

.mode-card {
  position: relative;
  background: var(--card-tinted-bg, rgba(255, 255, 255, 0.04));
  border: 1.5px solid var(--card-border, rgba(255, 255, 255, 0.08));
  border-radius: 16px;
  padding: 0.85rem 0.5rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: all 0.2s;
}

.mode-card.active {
  border-color: var(--color-primary, #6366f1);
  background: var(--primary-subtle, rgba(99, 102, 241, 0.15));
}

.mode-icon-wrap {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mode-icon-wrap.dark {
  background: #1e293b;
  color: #38bdf8;
}

.mode-icon-wrap.amoled {
  background: #000000;
  border: 1px solid #27272a;
  color: #e4e4e7;
}

.mode-icon-wrap.light {
  background: #fef08a;
  color: #ca8a04;
}

.mode-info {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.mode-name {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
}

.mode-desc {
  font-size: 0.65rem;
  color: var(--text-secondary, #94a3b8);
}

.active-check {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--color-primary, #6366f1);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Balance Scales List */
.scales-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.scale-row {
  background: var(--card-tinted-bg, rgba(255, 255, 255, 0.04));
  border: 1.5px solid var(--card-border, rgba(255, 255, 255, 0.08));
  border-radius: 14px;
  padding: 0.6rem 0.75rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  opacity: 0.72;
  transition: all 0.2s;
}

.scale-row.active {
  opacity: 1;
  border-color: var(--color-primary);
  background: var(--primary-subtle);
}

.scale-left {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.color-preview {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.25);
}

.check-icon {
  color: #ffffff;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.6));
}

.scale-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.scale-name {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
}

.scale-range {
  font-size: 0.68rem;
  color: var(--text-secondary, #94a3b8);
}

.active-scale-badge {
  font-size: 0.62rem;
  font-weight: 800;
  text-transform: uppercase;
  padding: 0.18rem 0.5rem;
  border-radius: 999px;
  background: var(--color-primary);
  color: #ffffff;
  flex-shrink: 0;
}

.done-btn {
  margin-top: 0.25rem;
  padding: 1rem;
  border-radius: 999px;
  font-size: 0.95rem;
  font-weight: 700;
  color: #ffffff;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  box-shadow: 0 4px 18px var(--primary-glow, rgba(99, 102, 241, 0.45));
  transition: all 0.2s;
}

.done-btn:active {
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
