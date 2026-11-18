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
} from 'lucide-vue-next'
import { useTransactions } from '../composables/useTransactions'

const { clearAllTransactions, isQrModalOpen } = useTransactions()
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

      <button class="open-qr-large-btn" @click="isQrModalOpen = true">
        <Wifi :size="18" />
        <span>Escanear QR Code com a Câmera</span>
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
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-bottom: 2rem;
}

.about-hero-card {
  background: #1c1c1e;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 24px;
  padding: 1.75rem 1.5rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
}

.app-avatar-glow {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 20px rgba(99, 102, 241, 0.45);
  margin-bottom: 1rem;
}

.about-hero-card h2 {
  font-size: 1.35rem;
  font-weight: 800;
  color: #ffffff;
  margin: 0;
}

.app-subtitle {
  font-size: 0.85rem;
  color: #8c8c8e;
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
  background: rgba(99, 102, 241, 0.2);
  color: #818cf8;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  border: 1px solid rgba(99, 102, 241, 0.35);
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
  background: #1c1c1e;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 20px;
  padding: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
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
  background: #242426;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.icon-circle.accent {
  background: rgba(56, 189, 248, 0.15);
  color: #38bdf8;
}

.icon-circle.primary {
  background: rgba(99, 102, 241, 0.2);
  color: #818cf8;
}

.icon-circle.danger {
  background: rgba(244, 63, 94, 0.15);
  color: #f43f5e;
}

.section-header h3 {
  font-size: 0.98rem;
  font-weight: 700;
  color: #ffffff;
  margin: 0;
}

.section-header p {
  font-size: 0.76rem;
  color: #8c8c8e;
  margin: 0.1rem 0 0;
}

/* Connect Section */
.ip-info-box {
  background: #242426;
  border: 1px solid rgba(255, 255, 255, 0.05);
  border-radius: 14px;
  padding: 0.75rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.ip-details {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.ip-label {
  font-size: 0.68rem;
  color: #8c8c8e;
  text-transform: uppercase;
  font-weight: 600;
}

.ip-value {
  font-size: 0.88rem;
  font-weight: 700;
  color: #38bdf8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.ip-copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: #6366f1;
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
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: #fff;
  padding: 0.95rem;
  border-radius: 999px;
  font-size: 0.88rem;
  font-weight: 700;
  box-shadow: 0 4px 16px rgba(99, 102, 241, 0.4);
  transition: all 0.2s;
}

.open-qr-large-btn:hover {
  background: linear-gradient(135deg, #4f46e5, #7c3aed);
}

/* PWA Steps */
.pwa-steps {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.pwa-step-item {
  background: #242426;
  padding: 0.8rem 1rem;
  border-radius: 14px;
}

.pwa-step-item strong {
  font-size: 0.82rem;
  color: #ffffff;
}

.pwa-step-item p {
  font-size: 0.78rem;
  color: #8c8c8e;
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
  background: #242426;
  color: #ffffff;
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
