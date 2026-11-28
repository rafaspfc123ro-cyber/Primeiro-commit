<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  Sparkles,
  Smartphone,
  Database,
  Trash2,
  ShieldCheck,
  Check,
  Copy,
  Wifi,
  Layers,
  Palette,
  StickyNote,
  Link2,
} from 'lucide-vue-next'
import { useTransactions } from '../composables/useTransactions'
import { useTheme } from '../composables/useTheme'
import { useNotes } from '../composables/useNotes'
import { useDeviceSync } from '../composables/useDeviceSync'

const { clearAllTransactions, isQrModalOpen } = useTransactions()
const { isThemeModalOpen, currentMode, currentAccent, accentOptions } = useTheme()
const { isNotesModalOpen, uncompletedCount } = useNotes()
const { isSyncModalOpen, syncCode } = useDeviceSync()
const isCopied = ref(false)
const mobileUrl = ref('')

async function resolveMobileUrl() {
  try {
    const res = await fetch('/api/network-info')
    if (res.ok) {
      const data = await res.json()
      if (data.url) {
        mobileUrl.value = data.url
        return
      }
    }
  } catch (e) {
    // Fallback
  }

  const port = window.location.port || '5173'
  const host = window.location.hostname === 'localhost' ? '127.0.0.1' : window.location.hostname
  mobileUrl.value = `http://${host}:${port}`
}

onMounted(() => {
  resolveMobileUrl()
})

async function copyUrl() {
  try {
    await navigator.clipboard.writeText(mobileUrl.value)
    isCopied.value = true
    setTimeout(() => {
      isCopied.value = false
    }, 2000)
  } catch (e) {
    isCopied.value = true
    setTimeout(() => {
      isCopied.value = false
    }, 2000)
  }
}

async function handleResetData() {
  if (confirm('Tem certeza que deseja apagar todos os registros do banco de dados?')) {
    await clearAllTransactions()
    alert('Todos os registros foram apagados com sucesso.')
  }
}
</script>

<template>
  <div class="mobile-about-container">
    <!-- App Hero Card Estilo Nubank -->
    <div class="about-hero-card">
      <div class="app-avatar-glow">
        <Sparkles :size="28" />
      </div>
      <h2>FinanControl</h2>
      <p class="app-subtitle">Controle Financeiro & Inteligência Mensal</p>
      <div class="badge-row">
        <span class="version-badge">v4.0 Nubank Style</span>
        <span class="db-badge">
          <Database :size="12" />
          SQLite Integrado
        </span>
      </div>
    </div>

    <!-- Mobile Connection Card -->
    <div class="card-section connect-section">
      <div class="section-header">
        <div class="icon-circle accent">
          <Smartphone :size="18" />
        </div>
        <div>
          <h3>Acesso no Celular</h3>
          <p>Conecte qualquer smartphone via Wi-Fi</p>
        </div>
      </div>

      <div class="ip-info-box">
        <div class="ip-details">
          <span class="ip-label">Link de Acesso Local</span>
          <span class="ip-value">{{ mobileUrl }}</span>
        </div>
        <button class="ip-copy-btn" :class="{ copied: isCopied }" @click="copyUrl">
          <Check v-if="isCopied" :size="15" />
          <Copy v-else :size="15" />
          <span>{{ isCopied ? 'Copiado!' : 'Copiar' }}</span>
        </button>
      </div>

      <button class="open-qr-large-btn" @click="isSyncModalOpen = true">
        <Link2 :size="18" />
        <span>Vincular Celular & PC ({{ syncCode || 'QR Code e Backup' }})</span>
      </button>

      <button class="open-qr-large-btn" @click="isQrModalOpen = true">
        <Wifi :size="18" />
        <span>Escanear QR Code com a Câmera</span>
      </button>
    </div>

    <!-- Personalização de Cores e Modo -->
    <div class="card-section">
      <div class="section-header">
        <div class="icon-circle primary">
          <Palette :size="18" />
        </div>
        <div>
          <h3>Aparência e Modo de Cor</h3>
          <p>Modo Escuro / Claro / AMOLED e cores de destaque</p>
        </div>
      </div>

      <div class="theme-summary-box">
        <div class="theme-summary-text">
          <span>Modo atual: <strong>{{ currentMode.toUpperCase() }}</strong></span>
          <span>Cor: <strong>{{ accentOptions.find((a) => a.id === currentAccent)?.name }}</strong></span>
        </div>
        <button class="open-theme-btn" @click="isThemeModalOpen = true">
          <Palette :size="16" />
          <span>Alterar Cores</span>
        </button>
      </div>
    </div>

    <!-- Bloco de Notas e Lembretes -->
    <div class="card-section">
      <div class="section-header">
        <div class="icon-circle accent">
          <StickyNote :size="18" />
        </div>
        <div>
          <h3>Notas & Lembretes</h3>
          <p>{{ uncompletedCount }} lembretes financeiros pendentes</p>
        </div>
      </div>

      <button class="open-notes-btn" @click="isNotesModalOpen = true">
        <StickyNote :size="16" />
        <span>Abrir Bloco de Notas</span>
      </button>
    </div>

    <!-- PWA Installation Guide -->
    <div class="card-section">
      <div class="section-header">
        <div class="icon-circle primary">
          <Layers :size="18" />
        </div>
        <div>
          <h3>Instalação como App (PWA)</h3>
          <p>Use como um app nativo em tela cheia</p>
        </div>
      </div>

      <div class="pwa-steps">
        <div class="pwa-step-item">
          <strong>No iPhone (Safari):</strong>
          <p>Abra o link, toque no ícone de <em>Compartilhar (quadrado com seta para cima)</em> e escolha <strong>"Adicionar à Tela de Início"</strong>.</p>
        </div>
        <div class="pwa-step-item">
          <strong>No Android (Chrome):</strong>
          <p>Abra o link, toque no menu de <em>3 pontinhos</em> e selecione <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.</p>
        </div>
      </div>
    </div>

    <!-- Technology & Architecture -->
    <div class="card-section">
      <div class="section-header">
        <div class="icon-circle">
          <ShieldCheck :size="18" />
        </div>
        <div>
          <h3>Tecnologias Utilizadas</h3>
          <p>Arquitetura moderna e ultrarrápida</p>
        </div>
      </div>

      <div class="tech-chips-grid">
        <span class="tech-pill">Vue 3 Composition API</span>
        <span class="tech-pill">TypeScript</span>
        <span class="tech-pill">Vite</span>
        <span class="tech-pill">Node 24 SQLite Nativo</span>
        <span class="tech-pill">Design System Nubank</span>
        <span class="tech-pill">Dashboard Mensal</span>
      </div>
    </div>

    <!-- Danger Zone: Reset Data -->
    <div class="card-section danger-section">
      <div class="section-header">
        <div class="icon-circle danger">
          <Trash2 :size="18" />
        </div>
        <div>
          <h3>Zona de Redefinição</h3>
          <p>Limpar histórico completo de transações</p>
        </div>
      </div>

      <button class="danger-btn" @click="handleResetData">
        <Trash2 :size="16" />
        <span>Apagar Todas as Transações</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.mobile-about-container {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  padding-bottom: 2rem;
  width: 100%;
  min-width: 0;
}

.about-hero-card {
  width: 100%;
  min-width: 0;
  background: var(--account-card-bg, #1c1c1e);
  border: 1px solid var(--primary-border, rgba(255, 255, 255, 0.06));
  border-radius: 24px;
  padding: 1.5rem 1.15rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: var(--card-shadow);
}

.app-avatar-glow {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 20px var(--primary-glow, rgba(99, 102, 241, 0.45));
  margin-bottom: 1rem;
}

.about-hero-card h2 {
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

.app-subtitle {
  font-size: 0.85rem;
  color: var(--text-secondary, #8c8c8e);
  margin: 0.3rem 0 1rem;
}

.badge-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  justify-content: center;
}

.version-badge {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  color: var(--color-primary-light, #818cf8);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  border: 1px solid var(--primary-border, rgba(99, 102, 241, 0.35));
}

.db-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  border: 1px solid rgba(16, 185, 129, 0.25);
}

/* Card Sections */
.card-section {
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 20px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  box-shadow: var(--card-shadow);
}

.section-header {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.icon-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--bg-surface-elevated, #242426);
  color: var(--text-primary, #ffffff);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-circle.accent,
.icon-circle.primary {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  color: var(--color-primary-light, #818cf8);
}

.icon-circle.danger {
  background: rgba(244, 63, 94, 0.15);
  color: #f43f5e;
}

.section-header h3 {
  font-size: 0.98rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

.section-header p {
  font-size: 0.76rem;
  color: var(--text-secondary, #8c8c8e);
  margin: 0.1rem 0 0;
}

/* Connect Section */
.ip-info-box {
  background: var(--bg-surface-elevated, #242426);
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.05));
  border-radius: 14px;
  padding: 0.75rem 0.9rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  min-width: 0;
}

.ip-details {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
  flex: 1 1 150px;
}

.ip-label {
  font-size: 0.68rem;
  color: var(--text-secondary, #8c8c8e);
  text-transform: uppercase;
  font-weight: 600;
}

.ip-value {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--color-primary-light, #38bdf8);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ip-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--color-primary, #6366f1);
  color: #fff;
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 600;
  flex-shrink: 0;
}

.ip-copy-btn.copied {
  background: #10b981;
}

.open-qr-large-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  color: #fff;
  padding: 0.95rem;
  border-radius: 999px;
  font-size: 0.88rem;
  font-weight: 700;
  box-shadow: 0 4px 16px var(--primary-glow, rgba(99, 102, 241, 0.4));
  transition: all 0.2s;
}

.open-qr-large-btn:hover {
  filter: brightness(1.1);
}

.theme-summary-box {
  background: var(--bg-surface-elevated, #242426);
  border: 1px solid var(--border-subtle, transparent);
  border-radius: 14px;
  padding: 0.85rem 0.95rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.theme-summary-text {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  font-size: 0.8rem;
  color: var(--text-secondary, #94a3b8);
}

.theme-summary-text strong {
  color: var(--text-primary, #ffffff);
}

.open-theme-btn,
.open-notes-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.75rem 1.15rem;
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 700;
  color: #ffffff;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  box-shadow: 0 4px 14px var(--primary-glow, rgba(99, 102, 241, 0.4));
  transition: all 0.2s;
}

.open-theme-btn:active,
.open-notes-btn:active {
  transform: scale(0.97);
}

/* PWA Steps */
.pwa-steps {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.pwa-step-item {
  background: var(--bg-surface-elevated, #242426);
  border: 1px solid var(--border-subtle, transparent);
  padding: 0.8rem 1rem;
  border-radius: 14px;
}

.pwa-step-item strong {
  font-size: 0.82rem;
  color: var(--text-primary, #ffffff);
}

.pwa-step-item p {
  font-size: 0.78rem;
  color: var(--text-secondary, #8c8c8e);
  margin: 0.2rem 0 0;
  line-height: 1.4;
}

/* Tech pills */
.tech-chips-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.tech-pill {
  background: var(--bg-surface-elevated, #242426);
  border: 1px solid var(--border-subtle, transparent);
  color: var(--text-primary, #ffffff);
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.4rem 0.75rem;
  border-radius: 999px;
}

/* Danger */
.danger-section {
  border-color: rgba(244, 63, 94, 0.2);
}

.danger-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  background: rgba(244, 63, 94, 0.12);
  color: #f43f5e;
  border: 1px solid rgba(244, 63, 94, 0.25);
  padding: 0.95rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 700;
  transition: all 0.2s;
}

.danger-btn:hover {
  background: rgba(244, 63, 94, 0.2);
}
</style>
