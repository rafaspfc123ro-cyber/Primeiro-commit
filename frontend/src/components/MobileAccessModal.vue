<script setup lang="ts">
import { ref, onMounted } from 'vue'
import QRCode from 'qrcode'
import {
  X,
  Smartphone,
  Wifi,
  Copy,
  Check,
} from 'lucide-vue-next'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const mobileUrl = ref('')
const qrCodeDataUrl = ref('')
const isCopied = ref(false)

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

  // Fallback baseado no hostname atual
  const port = window.location.port || '5173'
  const host = window.location.hostname === 'localhost' ? '127.0.0.1' : window.location.hostname
  mobileUrl.value = `http://${host}:${port}`
}

onMounted(async () => {
  await resolveMobileUrl()
  try {
    qrCodeDataUrl.value = await QRCode.toDataURL(mobileUrl.value, {
      width: 260,
      margin: 2,
      color: {
        dark: '#090d16',
        light: '#ffffff',
      },
    })
  } catch (err) {
    console.error('Erro ao gerar QR Code:', err)
  }
})

async function copyUrl() {
  try {
    await navigator.clipboard.writeText(mobileUrl.value)
    isCopied.value = true
    setTimeout(() => {
      isCopied.value = false
    }, 2500)
  } catch (e) {
    const input = document.createElement('input')
    input.value = mobileUrl.value
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    document.body.removeChild(input)
    isCopied.value = true
    setTimeout(() => {
      isCopied.value = false
    }, 2500)
  }
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="modal-sheet">
      <!-- Drag handle -->
      <div class="drag-handle" @click="emit('close')"></div>

      <!-- Header -->
      <div class="modal-header">
        <div class="header-title-wrap">
          <div class="icon-badge">
            <Smartphone :size="20" />
          </div>
          <div>
            <h3>Abrir no Celular</h3>
            <p>Acesse o app diretamente pelo smartphone</p>
          </div>
        </div>
        <button class="close-btn" @click="emit('close')" title="Fechar">
          <X :size="20" />
        </button>
      </div>

      <!-- QR Code Box -->
      <div class="qr-container">
        <div class="qr-card">
          <img
            v-if="qrCodeDataUrl"
            :src="qrCodeDataUrl"
            alt="QR Code para celular"
            class="qr-image"
          />
          <div v-else class="qr-placeholder">
            <span>Gerando QR Code...</span>
          </div>
          <div class="qr-badge">
            <Wifi :size="13" />
            <span>Rede Wi-Fi Local</span>
          </div>
        </div>

        <p class="qr-tip">
          Aponte a <strong>câmera do seu celular</strong> para o QR Code acima
        </p>
      </div>

      <!-- URL Direct Copy Box -->
      <div class="url-copy-box">
        <div class="url-info">
          <span class="url-label">Endereço de Acesso Local:</span>
          <span class="url-text">{{ mobileUrl }}</span>
        </div>
        <button class="copy-btn" :class="{ copied: isCopied }" @click="copyUrl">
          <Check v-if="isCopied" :size="16" />
          <Copy v-else :size="16" />
          <span>{{ isCopied ? 'Copiado!' : 'Copiar' }}</span>
        </button>
      </div>

      <!-- Instructions List -->
      <div class="steps-card">
        <h4>Como conectar em 3 passos:</h4>
        <ol class="steps-list">
          <li>
            <div class="step-num">1</div>
            <div>
              <strong>Mesma Rede:</strong>
              <p>Certifique-se de que o celular está conectado no mesmo Wi-Fi deste computador.</p>
            </div>
          </li>
          <li>
            <div class="step-num">2</div>
            <div>
              <strong>Escanear ou Digitar:</strong>
              <p>Abra a câmera do celular e toque no link gerado, ou digite o link no navegador do celular.</p>
            </div>
          </li>
          <li>
            <div class="step-num">3</div>
            <div>
              <strong>Instalar como App (PWA):</strong>
              <p>No celular, toque em <em>Compartilhar / Opções</em> &gt; <em>Adicionar à Tela de Início</em> para usar em tela cheia!</p>
            </div>
          </li>
        </ol>
      </div>

      <button class="done-btn" @click="emit('close')">
        Entendido, fechar
      </button>
    </div>
  </div>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(4, 7, 13, 0.78);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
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

.modal-sheet {
  background: var(--bg-modal, #111827);
  border: 1px solid var(--primary-border, rgba(255, 255, 255, 0.1));
  width: 100%;
  max-width: 460px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: 28px 28px 0 0;
  padding: 1rem 1.5rem 2rem;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.5);
  animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (min-width: 640px) {
  .modal-sheet {
    border-radius: 28px;
    padding: 1.5rem 1.75rem;
  }
}

.drag-handle {
  width: 42px;
  height: 5px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  margin: 0 auto 1.25rem;
  cursor: pointer;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.25rem;
}

.header-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.icon-badge {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 14px var(--primary-glow, rgba(99, 102, 241, 0.4));
}

.modal-header h3 {
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--text-primary, #f8fafc);
  margin: 0;
}

.modal-header p {
  font-size: 0.8rem;
  color: var(--text-secondary, #94a3b8);
  margin: 0.15rem 0 0;
}

.close-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--bg-surface-elevated, rgba(255, 255, 255, 0.08));
  color: var(--text-secondary, #94a3b8);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.close-btn:hover {
  background: var(--primary-subtle);
  color: var(--text-primary, #fff);
}

.qr-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 1.25rem;
}

.qr-card {
  background: #ffffff;
  padding: 1rem;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
}

.qr-image {
  width: 190px;
  height: 190px;
  border-radius: 12px;
  display: block;
}

.qr-placeholder {
  width: 190px;
  height: 190px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  font-size: 0.85rem;
}

.qr-badge {
  margin-top: 0.6rem;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: #f1f5f9;
  color: #0f172a;
  padding: 0.25rem 0.65rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
}

.qr-tip {
  margin-top: 0.75rem;
  font-size: 0.85rem;
  color: var(--text-secondary, #cbd5e1);
  text-align: center;
}

.qr-tip strong {
  color: var(--color-primary-light, #818cf8);
}

.url-copy-box {
  background: var(--card-tinted-bg, #1a2234);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.08));
  border-radius: 14px;
  padding: 0.75rem 0.9rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  margin-bottom: 1.25rem;
  min-width: 0;
}

.url-info {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
  flex: 1 1 150px;
}

.url-label {
  font-size: 0.7rem;
  color: var(--text-secondary, #94a3b8);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 600;
}

.url-text {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-primary-light, #38bdf8);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--color-primary, #6366f1);
  color: #fff;
  padding: 0.45rem 0.85rem;
  border-radius: 10px;
  font-size: 0.8rem;
  font-weight: 600;
  transition: all 0.2s;
  flex-shrink: 0;
}

.copy-btn:hover {
  filter: brightness(1.1);
}

.copy-btn.copied {
  background: #10b981;
}

.steps-card {
  background: var(--card-tinted-bg, rgba(255, 255, 255, 0.03));
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  border-radius: 16px;
  padding: 1rem 1.1rem;
  margin-bottom: 1.25rem;
}

.steps-card h4 {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-primary, #cbd5e1);
  margin-bottom: 0.75rem;
}

.steps-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.steps-list li {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
}

.step-num {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.25));
  color: var(--color-primary-light, #818cf8);
  font-size: 0.75rem;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 0.1rem;
}

.steps-list strong {
  font-size: 0.82rem;
  color: #f1f5f9;
}

.steps-list p {
  font-size: 0.76rem;
  color: #94a3b8;
  margin: 0.1rem 0 0;
  line-height: 1.4;
}

.done-btn {
  width: 100%;
  padding: 0.85rem;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.08);
  color: #f1f5f9;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.2s;
}

.done-btn:hover {
  background: rgba(255, 255, 255, 0.14);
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
