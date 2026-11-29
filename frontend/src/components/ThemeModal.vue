<script setup lang="ts">
import { X, Moon, Sun, Check, Palette } from 'lucide-vue-next'
import { useTheme, type ThemeMode, type AccentColorId } from '../composables/useTheme'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const { currentMode, currentAccentId, accentColors, setMode, setAccentColor } = useTheme()

function handleSelectMode(m: ThemeMode) {
  setMode(m)
}

function handleSelectAccent(id: AccentColorId) {
  setAccentColor(id)
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="bottom-sheet" role="dialog" aria-modal="true" aria-label="Aparência e Cor">
      <div class="drag-handle" @click="emit('close')"></div>

      <div class="sheet-header">
        <div class="header-left">
          <div class="icon-circle">
            <Palette :size="20" />
          </div>
          <div>
            <h3>Aparência & Cor</h3>
            <p>Personalize a cor dos botões e o modo de exibição</p>
          </div>
        </div>
        <button type="button" class="close-btn" @click="emit('close')" title="Fechar">
          <X :size="20" />
        </button>
      </div>

      <div class="theme-content">
        <!-- 1. Cor dos Botões e Ícones -->
        <div class="section-box">
          <span class="section-title">Cor dos Botões e Ícones</span>
          <div class="accents-grid">
            <button
              v-for="item in accentColors"
              :key="item.id"
              type="button"
              class="accent-chip"
              :class="{ active: currentAccentId === item.id }"
              @click="handleSelectAccent(item.id)"
            >
              <span class="accent-dot" :style="{ background: item.gradient }">
                <Check v-if="currentAccentId === item.id" :size="14" class="check-icon" />
              </span>
              <span class="accent-name">{{ item.name }}</span>
            </button>
          </div>
        </div>

        <!-- 2. Modo de Exibição -->
        <div class="section-box">
          <span class="section-title">Modo de Exibição</span>
          <div class="modes-grid">
            <button
              type="button"
              class="mode-card"
              :class="{ active: currentMode === 'light' }"
              @click="handleSelectMode('light')"
            >
              <div class="mode-icon-wrap light">
                <Sun :size="19" />
              </div>
              <div class="mode-info">
                <span class="mode-name">Claro</span>
                <span class="mode-desc">Fundo branco</span>
              </div>
              <div v-if="currentMode === 'light'" class="active-check">
                <Check :size="14" />
              </div>
            </button>

            <button
              type="button"
              class="mode-card"
              :class="{ active: currentMode === 'dark' || currentMode === 'amoled' }"
              @click="handleSelectMode('dark')"
            >
              <div class="mode-icon-wrap dark">
                <Moon :size="19" />
              </div>
              <div class="mode-info">
                <span class="mode-name">Noturno</span>
                <span class="mode-desc">Fundo escuro</span>
              </div>
              <div v-if="currentMode === 'dark' || currentMode === 'amoled'" class="active-check">
                <Check :size="14" />
              </div>
            </button>
          </div>
        </div>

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
  background: rgba(0, 0, 0, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

@media (min-width: 640px) {
  .modal-backdrop {
    align-items: center;
    padding: 1.5rem;
  }
}

.bottom-sheet {
  background: var(--bg-modal, #ffffff);
  border-top: 1px solid var(--card-border);
  width: 100%;
  max-width: 460px;
  max-height: 88dvh;
  overflow-y: auto;
  border-radius: 26px 26px 0 0;
  padding: 0.9rem 1.15rem calc(1.5rem + var(--sab));
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.35);
}

.drag-handle {
  width: 40px;
  height: 4px;
  background: var(--border-subtle);
  border-radius: 999px;
  margin: 0 auto 0.95rem;
  cursor: pointer;
}

.sheet-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.15rem;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.icon-circle {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: var(--primary-subtle);
  border: 1px solid var(--primary-border);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.sheet-header h3 {
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--text-primary);
}

.sheet-header p {
  font-size: 0.74rem;
  color: var(--text-secondary);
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

.theme-content {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.section-box {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.section-title {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.accents-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem;
}

.accent-chip {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.65rem 0.75rem;
  border-radius: 14px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  text-align: left;
  transition: all 0.2s ease;
}

.accent-chip.active {
  border-color: var(--color-primary);
  background: var(--primary-subtle);
}

.accent-dot {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #ffffff;
}

.accent-name {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--text-primary);
}

.modes-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
}

.mode-card {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.75rem 0.8rem;
  border-radius: 16px;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  text-align: left;
  position: relative;
}

.mode-card.active {
  border-color: var(--color-primary);
  background: var(--primary-subtle);
}

.mode-icon-wrap {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.mode-icon-wrap.light {
  background: #fef3c7;
  color: #d97706;
}

.mode-icon-wrap.dark {
  background: #1e293b;
  color: #e2e8f0;
}

.mode-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.mode-name {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--text-primary);
}

.mode-desc {
  font-size: 0.68rem;
  color: var(--text-secondary);
}

.active-check {
  margin-left: auto;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--primary-gradient);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.done-btn {
  margin-top: 0.25rem;
  width: 100%;
  padding: 0.88rem 1rem;
  border-radius: 14px;
  background: var(--primary-gradient);
  color: #ffffff;
  font-weight: 700;
  font-size: 0.92rem;
}
</style>
