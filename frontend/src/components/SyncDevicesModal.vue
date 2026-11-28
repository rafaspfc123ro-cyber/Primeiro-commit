<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import QRCode from 'qrcode'
import {
  X,
  RefreshCw,
  Smartphone,
  Laptop,
  Link2,
  Copy,
  Check,
  Download,
  Upload,
  ShieldCheck,
  AlertCircle,
} from 'lucide-vue-next'
import { useDeviceSync } from '../composables/useDeviceSync'
import { useTransactions } from '../composables/useTransactions'

const emit = defineEmits<{
  (e: 'close'): void
}>()

const {
  syncCode,
  isSyncBusy,
  syncStatusMsg,
  syncErrorMsg,
  ensureLinkedProfile,
  joinWithSyncCode,
  downloadBackupJson,
  restoreBackupFile,
  reloadEverything,
} = useDeviceSync()

const { isBackendOnline, pendingSyncCount, lastSyncAt, transactions } = useTransactions()

const inputCode = ref('')
const isCopied = ref(false)
const syncUrl = ref('')
const qrCodeDataUrl = ref('')
const fileInputRef = ref<HTMLInputElement | null>(null)
const dbStatus = ref<{ engine: 'postgresql' | 'sqlite'; persistent: boolean; isVercel: boolean } | null>(null)

async function fetchDbStatus() {
  try {
    const res = await fetch('/api/sync/status')
    if (res.ok) {
      const data = await res.json()
      dbStatus.value = {
        engine: data.engine === 'postgresql' ? 'postgresql' : 'sqlite',
        persistent: Boolean(data.persistent),
        isVercel: Boolean(data.isVercel),
      }
    }
  } catch {
    dbStatus.value = null
  }
}

async function buildSyncUrlAndQr() {
  const activeCode = syncCode.value || (await ensureLinkedProfile())
  let baseUrl = window.location.origin

  try {
    const res = await fetch('/api/network-info')
    if (res.ok) {
      const data = await res.json()
      if (data.url && window.location.hostname === 'localhost') {
        baseUrl = data.url
      }
    }
  } catch {
    // fallback to current origin
  }

  const finalUrl = activeCode ? `${baseUrl}/?sync=${encodeURIComponent(activeCode)}` : baseUrl
  syncUrl.value = finalUrl

  try {
    qrCodeDataUrl.value = await QRCode.toDataURL(finalUrl, {
      width: 220,
      margin: 2,
      color: {
        dark: '#090d16',
        light: '#ffffff',
      },
    })
  } catch {
    // ignore
  }
}

onMounted(() => {
  buildSyncUrlAndQr()
  fetchDbStatus()
})

watch(syncCode, () => {
  buildSyncUrlAndQr()
})

async function handleManualSync() {
  await Promise.all([reloadEverything(), fetchDbStatus()])
}

async function copyCode() {
  const val = syncCode.value || syncUrl.value
  if (!val) return
  try {
    await navigator.clipboard.writeText(val)
    isCopied.value = true
    setTimeout(() => (isCopied.value = false), 2000)
  } catch {
    isCopied.value = true
    setTimeout(() => (isCopied.value = false), 2000)
  }
}

async function handleJoinCode() {
  if (!inputCode.value.trim()) return
  const ok = await joinWithSyncCode(inputCode.value)
  if (ok) inputCode.value = ''
}

function triggerFilePicker() {
  fileInputRef.value?.click()
}

async function handleFileSelected(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return
  await restoreBackupFile(file, 'merge')
  target.value = ''
}
</script>

<template>
  <div class="modal-backdrop" @click.self="emit('close')">
    <div class="bottom-sheet" role="dialog" aria-modal="true">
      <div class="drag-handle" @click="emit('close')"></div>

      <!-- Header -->
      <div class="sheet-header">
        <div class="header-left">
          <div class="icon-circle">
            <Link2 :size="20" />
          </div>
          <div>
            <h3>Vincular Celular & PC</h3>
            <p>Sincronização em tempo real e backup do histórico</p>
          </div>
        </div>
        <button class="close-btn" @click="emit('close')">
          <X :size="20" />
        </button>
      </div>

      <div class="sync-content">
        <!-- Banner de Status de Conexão -->
        <div class="status-card" :class="isBackendOnline ? 'online' : 'offline'">
          <div class="status-left">
            <div class="devices-pair">
              <Laptop :size="16" />
              <span class="sync-dots">•••</span>
              <Smartphone :size="16" />
            </div>
            <div class="status-texts">
              <strong>
                {{
                  !isBackendOnline
                    ? 'Modo Offline (Salvo no aparelho)'
                    : dbStatus?.engine === 'postgresql'
                      ? 'PostgreSQL Conectado (Persistente)'
                      : dbStatus?.isVercel
                        ? 'SQLite Temporário (Configure DATABASE_URL)'
                        : 'Banco SQLite Local Conectado'
                }}
              </strong>
              <span>
                {{ transactions.length }} lançamentos
                <template v-if="pendingSyncCount > 0"> • {{ pendingSyncCount }} pendentes de envio</template>
                <template v-else-if="lastSyncAt"> • Sync às {{ lastSyncAt }}</template>
              </span>
            </div>
          </div>

          <button
            type="button"
            class="sync-now-btn"
            :disabled="isSyncBusy"
            @click="handleManualSync"
            title="Sincronizar agora"
          >
            <RefreshCw :size="15" :class="{ spinning: isSyncBusy }" />
          </button>
        </div>

        <!-- Feedback -->
        <div v-if="syncStatusMsg" class="feedback-banner success">
          <ShieldCheck :size="16" />
          <span>{{ syncStatusMsg }}</span>
        </div>
        <div v-if="syncErrorMsg" class="feedback-banner error">
          <AlertCircle :size="16" />
          <span>{{ syncErrorMsg }}</span>
        </div>

        <!-- Código de Vínculo + QR Code -->
        <div class="sync-section-card">
          <div class="section-head">
            <span class="section-label">1. Conectar Celular com QR Code ou Código</span>
            <span class="code-pill" v-if="syncCode">{{ syncCode }}</span>
          </div>

          <div class="qr-row">
            <div class="qr-box" v-if="qrCodeDataUrl">
              <img :src="qrCodeDataUrl" alt="QR Code de Vínculo" class="qr-img" />
            </div>
            <div class="qr-info">
              <p>
                Aponte a câmera do celular para o QR Code ao lado para abrir o app já vinculado ao mesmo banco do PC.
              </p>
              <button type="button" class="copy-code-btn" @click="copyCode">
                <Check v-if="isCopied" :size="14" />
                <Copy v-else :size="14" />
                <span>{{ isCopied ? 'Código Copiado!' : `Copiar ${syncCode || 'Código'}` }}</span>
              </button>
            </div>
          </div>

          <!-- Inserir código manualmente -->
          <form class="join-form" @submit.prevent="handleJoinCode">
            <input
              v-model="inputCode"
              type="text"
              placeholder="Ou digite um código (ex: FC-XXXX-XXXX)"
              class="code-input"
            />
            <button type="submit" class="join-btn" :disabled="isSyncBusy || !inputCode.trim()">
              Vincular
            </button>
          </form>
        </div>

        <!-- Backup e Restauração -->
        <div class="sync-section-card">
          <span class="section-label">2. Cópia de Segurança (Nunca perder o histórico)</span>
          <p class="backup-desc">
            Exporte todo seu histórico (transações, metas, orçamentos, notas e carteiras) para um arquivo seguro ou restaure um backup salvo.
          </p>

          <div class="backup-actions">
            <button
              type="button"
              class="backup-btn export"
              :disabled="isSyncBusy"
              @click="downloadBackupJson"
            >
              <Download :size="16" />
              <span>Baixar Backup (.json)</span>
            </button>

            <button
              type="button"
              class="backup-btn import"
              :disabled="isSyncBusy"
              @click="triggerFilePicker"
            >
              <Upload :size="16" />
              <span>Restaurar Backup</span>
            </button>

            <input
              ref="fileInputRef"
              type="file"
              accept=".json,application/json"
              class="hidden-file-input"
              @change="handleFileSelected"
            />
          </div>
        </div>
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
    padding: 1.25rem;
  }
}

.bottom-sheet {
  background: var(--bg-modal, #121214);
  border: 1px solid var(--primary-border, rgba(255, 255, 255, 0.1));
  width: 100%;
  max-width: 460px;
  max-height: 90dvh;
  overflow-y: auto;
  border-radius: 28px 28px 0 0;
  padding: 1rem 1.25rem 2rem;
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.55);
  animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@media (min-width: 640px) {
  .bottom-sheet {
    border-radius: 26px;
    padding: 1.4rem 1.6rem;
  }
}

.drag-handle {
  width: 42px;
  height: 5px;
  background: rgba(255, 255, 255, 0.25);
  border-radius: 999px;
  margin: 0 auto 1.1rem;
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
  gap: 0.75rem;
  min-width: 0;
}

.icon-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  color: var(--color-primary-light, #818cf8);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.sheet-header h3 {
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  margin: 0;
}

.sheet-header p {
  font-size: 0.75rem;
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
  flex-shrink: 0;
}

.sync-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.status-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  padding: 0.85rem 0.95rem;
  border-radius: 16px;
  border: 1px solid var(--card-border);
}

.status-card.online {
  background: rgba(16, 185, 129, 0.12);
  border-color: rgba(16, 185, 129, 0.32);
}

.status-card.offline {
  background: rgba(245, 158, 11, 0.12);
  border-color: rgba(245, 158, 11, 0.32);
}

.status-left {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  min-width: 0;
}

.devices-pair {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  color: #34d399;
  flex-shrink: 0;
}

.status-card.offline .devices-pair {
  color: #fbbf24;
}

.sync-dots {
  font-size: 0.65rem;
  letter-spacing: 1px;
}

.status-texts {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.status-texts strong {
  font-size: 0.82rem;
  color: var(--text-primary, #ffffff);
}

.status-texts span {
  font-size: 0.7rem;
  color: var(--text-secondary, #94a3b8);
}

.sync-now-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--bg-surface-elevated);
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.spinning {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.feedback-banner {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.7rem 0.9rem;
  border-radius: 12px;
  font-size: 0.78rem;
  font-weight: 600;
}

.feedback-banner.success {
  background: rgba(16, 185, 129, 0.15);
  color: #34d399;
}

.feedback-banner.error {
  background: rgba(244, 63, 94, 0.15);
  color: #fb7185;
}

.sync-section-card {
  background: var(--card-tinted-bg, #1c1c1e);
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.08));
  border-radius: 18px;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.section-label {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-secondary, #94a3b8);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.code-pill {
  font-family: monospace;
  font-size: 0.78rem;
  font-weight: 800;
  background: var(--primary-subtle);
  color: var(--color-primary-light);
  border: 1px solid var(--primary-border);
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
}

.qr-row {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

@media (max-width: 359px) {
  .qr-row {
    flex-direction: column;
    align-items: flex-start;
  }
}

.qr-box {
  background: #ffffff;
  padding: 0.45rem;
  border-radius: 14px;
  flex-shrink: 0;
}

.qr-img {
  width: 108px;
  height: 108px;
  display: block;
  border-radius: 8px;
}

.qr-info {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  min-width: 0;
  flex: 1;
}

.qr-info p {
  font-size: 0.76rem;
  color: var(--text-secondary, #cbd5e1);
  line-height: 1.4;
}

.copy-code-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  background: var(--primary-gradient);
  color: #ffffff;
  padding: 0.5rem 0.8rem;
  border-radius: 10px;
  font-size: 0.75rem;
  font-weight: 700;
}

.join-form {
  display: flex;
  gap: 0.5rem;
}

@media (max-width: 359px) {
  .join-form {
    flex-direction: column;
  }
}

.code-input {
  flex: 1;
  min-width: 0;
  background: var(--bg-surface-elevated);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  padding: 0.65rem 0.85rem;
  color: var(--text-primary);
  font-size: 0.85rem;
  font-weight: 600;
  outline: none;
}

.code-input:focus {
  border-color: var(--color-primary);
}

.join-btn {
  background: var(--color-primary);
  color: #ffffff;
  padding: 0.65rem 1rem;
  border-radius: 12px;
  font-size: 0.82rem;
  font-weight: 700;
  flex-shrink: 0;
}

.join-btn:disabled {
  opacity: 0.5;
}

.backup-desc {
  font-size: 0.76rem;
  color: var(--text-secondary);
  line-height: 1.4;
}

.backup-actions {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.6rem;
}

@media (min-width: 360px) {
  .backup-actions {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.backup-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.75rem 0.7rem;
  border-radius: 12px;
  font-size: 0.78rem;
  font-weight: 700;
  transition: all 0.2s;
}

.backup-btn.export {
  background: var(--primary-gradient);
  color: #ffffff;
  box-shadow: 0 4px 14px var(--primary-glow);
}

.backup-btn.import {
  background: var(--bg-surface-elevated);
  color: var(--text-primary);
  border: 1px solid var(--primary-border);
}

.hidden-file-input {
  display: none;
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
