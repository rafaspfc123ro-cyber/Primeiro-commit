<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import {
  Eye,
  EyeOff,
  Lock,
  Layers,
  Wallet,
  Trash2,
  TrendingUp,
  ArrowDownRight,
  Clock,
  Bell,
  BellRing,
} from 'lucide-vue-next'
import AnimatedCounter from './AnimatedCounter.vue'
import { useJointAccount } from '../composables/useJointAccount'
import { useTheme, resolveBalanceScaleId } from '../composables/useTheme'
import { useAuth } from '../composables/useAuth'
import { usePushNotifications } from '../composables/usePushNotifications'
import { formatCurrency, formatDate } from '../utils/formatters'

const {
  entries,
  freeBalance,
  lockedBalance,
  totalGeneral,
  liveNotificationText,
  fetchJointEntries,
  startJointPolling,
  stopJointPolling,
  removeInvestment,
  openJointModal,
} = useJointAccount()

const {
  isSupported: isPushSupported,
  needsIosInstall,
  isSubscribed,
  isBusy: isPushBusy,
  pushMessage,
  pushError,
  syncPushStatus,
  enablePushNotifications,
  disablePushNotifications,
} = usePushNotifications()

onMounted(() => {
  fetchJointEntries()
  startJointPolling()
  syncPushStatus()
})

onUnmounted(() => {
  stopJointPolling()
})

const { isCurrentUserMaster } = useAuth()
const { balanceScales } = useTheme()
const isPrivate = ref(false)

function getScaleOption(value: number) {
  const id = resolveBalanceScaleId(value)
  return balanceScales.find((s) => s.id === id) || balanceScales[1]!
}

const freeScale = computed(() => getScaleOption(freeBalance.value))
</script>

<template>
  <div class="joint-home-container">
    <!-- Toast ao vivo quando outro usuário lança valor -->
    <transition name="modal-fade">
      <div v-if="liveNotificationText" class="live-toast-banner">
        <BellRing :size="16" />
        <span>{{ liveNotificationText }}</span>
      </div>
    </transition>

    <!-- Card Principal: Conta Conjunta (cor vibrante conforme Saldo Livre) -->
    <div class="account-card" :style="{ background: freeScale.gradient }">
      <div class="card-header-row">
        <div class="brand-title-wrap">
          <div class="brand-badge-dot" :style="{ backgroundColor: '#ffffff' }"></div>
          <span class="account-title">Conta Conjunta</span>
          <span class="status-tag" :style="{ color: freeScale.colorDark }">
            {{ freeScale.badgeLabel }}
          </span>
        </div>

        <button
          type="button"
          class="privacy-eye-btn"
          :title="isPrivate ? 'Mostrar saldos' : 'Ocultar saldos'"
          @click="isPrivate = !isPrivate"
        >
          <EyeOff v-if="isPrivate" :size="18" />
          <Eye v-else :size="18" />
        </button>
      </div>

      <!-- Maior em destaque: Saldo Livre (30%) -->
      <div class="balance-section">
        <span class="balance-subtitle">Saldo Livre (30%)</span>
        <div class="balance-value-row">
          <div v-if="isPrivate" class="masked-balance-text">
            R$ ••••••••
          </div>
          <div v-else class="balance-counter-wrap">
            <AnimatedCounter :value="freeBalance" />
          </div>
        </div>
        <span class="split-hint">
          Disponível para uso • 30% de cada valor investido
        </span>
      </div>

      <!-- Em baixo: Saldo Não Mexer (70%) e Total Geral (Soma) com fundo transparente -->
      <div class="metrics-grid">
        <div class="metric-box metric-glass">
          <div class="metric-top">
            <div class="metric-icon-wrap">
              <Lock :size="12" :stroke-width="2.5" />
            </div>
            <span class="metric-name">Saldo Não Mexer</span>
          </div>
          <span class="metric-value">
            {{ isPrivate ? '••••' : formatCurrency(lockedBalance) }}
          </span>
          <span class="metric-sub">
            Reserva (70%)
          </span>
        </div>

        <div class="metric-box metric-glass">
          <div class="metric-top">
            <div class="metric-icon-wrap">
              <Layers :size="12" :stroke-width="2.5" />
            </div>
            <span class="metric-name">Total Geral</span>
          </div>
          <span class="metric-value">
            {{ isPrivate ? '••••' : formatCurrency(totalGeneral) }}
          </span>
          <span class="metric-sub">
            Soma (100%)
          </span>
        </div>
      </div>
    </div>

    <!-- Barra de Notificações Push entre Aparelhos -->
    <div v-if="isPushSupported || needsIosInstall" class="push-banner-card">
      <div class="push-banner-row">
        <div class="push-info">
          <div class="push-icon-badge" :class="{ active: isSubscribed }">
            <BellRing v-if="isSubscribed" :size="16" />
            <Bell v-else :size="16" />
          </div>
          <div class="push-texts">
            <span class="push-title">
              {{ isSubscribed ? 'Notificações ativas neste aparelho' : 'Avisar quando outro usuário lançar' }}
            </span>
            <span class="push-sub">
              {{
                needsIosInstall
                  ? 'No iPhone: Compartilhar → Adicionar à Tela de Início'
                  : isSubscribed
                    ? 'Você receberá alertas mesmo com o app fechado'
                    : 'Ative para receber alerta no celular a cada lançamento'
              }}
            </span>
          </div>
        </div>

        <button
          type="button"
          class="push-toggle-btn"
          :class="{ active: isSubscribed }"
          :disabled="isPushBusy"
          @click="isSubscribed ? disablePushNotifications() : enablePushNotifications()"
        >
          {{ isPushBusy ? '...' : isSubscribed ? 'Ativo' : 'Ativar' }}
        </button>
      </div>

      <p v-if="pushError" class="push-feedback error">{{ pushError }}</p>
      <p v-else-if="pushMessage" class="push-feedback success">{{ pushMessage }}</p>
    </div>

    <!-- Histórico de Movimentações -->
    <section class="recent-movements-card">
      <div class="section-header">
        <div class="section-title-wrap">
          <Clock :size="16" class="section-icon" />
          <h3>Movimentações</h3>
        </div>
        <button type="button" class="quick-add-link" @click="openJointModal">
          + Entrada / Saída
        </button>
      </div>

      <div v-if="entries.length === 0" class="empty-state">
        <Wallet :size="28" class="empty-icon" />
        <p>Nenhum valor movimentado ainda.</p>
        <span>
          Toque no botão <strong>+</strong> no canto para adicionar um investimento (30% / 70%) ou registrar uma saída.
        </span>
      </div>

      <ul v-else class="entries-list">
        <li v-for="item in entries" :key="item.id" class="entry-row">
          <div class="entry-left">
            <div class="entry-icon" :class="{ withdraw: item.kind === 'withdraw' }">
              <ArrowDownRight v-if="item.kind === 'withdraw'" :size="16" />
              <TrendingUp v-else :size="16" />
            </div>
            <div class="entry-info">
              <span class="entry-desc">{{ item.description }}</span>
              <span class="entry-date">
                {{ formatDate(item.date) }} • Por: <strong>{{ item.createdBy || 'Usuário' }}</strong>
              </span>
              <div v-if="item.kind === 'withdraw'" class="entry-split-pills">
                <span class="pill-withdraw">
                  Saída • {{ item.withdrawTarget === 'locked' ? 'Saldo Não Mexer' : 'Saldo Livre' }}
                </span>
              </div>
              <div v-else class="entry-split-pills">
                <span class="pill-free">
                  Livre: {{ isPrivate ? '••••' : formatCurrency(item.freeAmount) }}
                </span>
                <span class="pill-locked">
                  Não Mexer: {{ isPrivate ? '••••' : formatCurrency(item.lockedAmount) }}
                </span>
              </div>
            </div>
          </div>

          <div class="entry-right">
            <span class="entry-amount" :class="{ withdraw: item.kind === 'withdraw' }">
              {{ item.kind === 'withdraw' ? '− ' : '+ ' }}{{ isPrivate ? '••••' : formatCurrency(item.amount) }}
            </span>
            <button
              v-if="isCurrentUserMaster"
              type="button"
              class="delete-entry-btn"
              title="Remover registro"
              @click="removeInvestment(item.id)"
            >
              <Trash2 :size="14" />
            </button>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.joint-home-container {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.live-toast-banner {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.75rem 0.95rem;
  border-radius: 16px;
  background: var(--primary-gradient);
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 700;
  box-shadow: 0 8px 20px var(--primary-glow);
}

.push-banner-card {
  background: var(--card-tinted-bg);
  border: 1px solid var(--card-border);
  border-radius: 18px;
  padding: 0.8rem 0.95rem;
  box-shadow: var(--card-shadow);
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.push-banner-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.push-info {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
  flex: 1;
}

.push-icon-badge {
  width: 34px;
  height: 34px;
  border-radius: 11px;
  background: var(--primary-subtle);
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.push-icon-badge.active {
  background: var(--color-success-bg);
  color: var(--color-success);
}

.push-texts {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
}

.push-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-primary);
}

.push-sub {
  font-size: 0.7rem;
  color: var(--text-secondary);
  line-height: 1.3;
}

.push-toggle-btn {
  padding: 0.45rem 0.8rem;
  border-radius: 11px;
  background: var(--primary-gradient);
  color: #ffffff;
  font-size: 0.75rem;
  font-weight: 700;
  flex-shrink: 0;
}

.push-toggle-btn.active {
  background: var(--color-success-bg);
  color: var(--color-success);
  border: 1px solid rgba(16, 185, 129, 0.35);
}

.push-feedback {
  font-size: 0.72rem;
  font-weight: 600;
}

.push-feedback.error {
  color: var(--color-danger);
}

.push-feedback.success {
  color: var(--color-success);
}

.account-card {
  background: var(--account-card-bg);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 24px;
  padding: 1.25rem;
  box-shadow: var(--card-shadow);
  color: #ffffff;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  position: relative;
  overflow: hidden;
  transition: background 0.35s ease;
}

.account-card .account-title,
.account-card .balance-value-row,
.account-card .masked-balance-text {
  color: #ffffff;
}

.account-card .balance-subtitle,
.account-card .split-hint {
  color: rgba(255, 255, 255, 0.85);
}

.account-card .privacy-eye-btn {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
}

.metric-box.metric-glass {
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.24);
  backdrop-filter: blur(6px);
  color: #ffffff;
}

.metric-box.metric-glass .metric-icon-wrap {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.metric-box.metric-glass .metric-name,
.metric-box.metric-glass .metric-sub {
  color: rgba(255, 255, 255, 0.88);
}

.metric-box.metric-glass .metric-value {
  color: #ffffff;
}

.card-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.brand-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.brand-badge-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  box-shadow: 0 0 10px var(--primary-glow);
  flex-shrink: 0;
}

.account-title {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-primary);
}

.status-tag {
  font-size: 0.66rem;
  font-weight: 800;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: #ffffff;
}

.privacy-eye-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.balance-section {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.balance-subtitle {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.balance-value-row {
  font-size: clamp(1.85rem, 6.5vw, 2.3rem);
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.masked-balance-text {
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.split-hint {
  font-size: 0.74rem;
  color: var(--text-secondary);
}

/* Escala do Saldo Livre */
.balance-scale-bar-wrap {
  margin-top: 0.45rem;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.balance-scale-segments {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
}

.scale-segment {
  height: 5px;
  border-radius: 999px;
  opacity: 0.26;
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.scale-segment.active {
  opacity: 1;
  transform: scaleY(1.25);
}

.scale-tier-label {
  font-size: 0.68rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.7rem;
}

.metric-box {
  background: var(--bg-row-subtle, rgba(255, 255, 255, 0.05));
  border: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.08));
  border-radius: 16px;
  padding: 0.75rem 0.85rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 0;
}

.metric-top {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.metric-icon-wrap {
  width: 22px;
  height: 22px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.metric-icon-wrap.locked {
  background: rgba(245, 158, 11, 0.16);
  color: #f59e0b;
}

.metric-icon-wrap.total {
  background: var(--color-success-bg, rgba(16, 185, 129, 0.16));
  color: var(--color-success, #10b981);
}

.metric-name {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.metric-value {
  font-size: 1.02rem;
  font-weight: 800;
  color: var(--text-primary);
}

.locked-color {
  color: #fbbf24;
}

.total-color {
  color: var(--color-success, #10b981);
}

.metric-sub {
  font-size: 0.66rem;
  font-weight: 600;
}

.mini-scale-segments {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 3px;
  margin-top: 0.15rem;
}

.mini-scale-segment {
  height: 3.5px;
  border-radius: 999px;
  opacity: 0.24;
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.mini-scale-segment.active {
  opacity: 1;
  transform: scaleY(1.25);
}

.recent-movements-card {
  background: var(--card-tinted-bg);
  border: 1px solid var(--card-border);
  border-radius: 22px;
  padding: 1.1rem;
  box-shadow: var(--card-shadow);
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.section-icon {
  color: var(--color-primary-light);
}

.section-header h3 {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--text-primary);
}

.quick-add-link {
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--color-primary-light);
  padding: 0.28rem 0.6rem;
  border-radius: 10px;
  background: var(--primary-subtle);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 1.5rem 0.75rem;
  gap: 0.4rem;
  color: var(--text-secondary);
}

.empty-icon {
  color: var(--text-muted);
  margin-bottom: 0.2rem;
}

.empty-state p {
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--text-primary);
}

.empty-state span {
  font-size: 0.76rem;
  line-height: 1.4;
}

.entries-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.entry-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  padding: 0.75rem;
  border-radius: 16px;
  background: var(--bg-row-subtle);
  border: 1px solid var(--border-subtle);
}

.entry-left {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  min-width: 0;
  flex: 1;
}

.entry-icon {
  width: 34px;
  height: 34px;
  border-radius: 11px;
  background: var(--primary-subtle);
  color: var(--color-primary-light);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.entry-icon.withdraw {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.entry-info {
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
  min-width: 0;
}

.entry-desc {
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.entry-date {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.entry-split-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.2rem;
}

.pill-free,
.pill-locked,
.pill-withdraw {
  font-size: 0.66rem;
  font-weight: 700;
  padding: 0.14rem 0.45rem;
  border-radius: 8px;
}

.pill-free {
  background: var(--color-success-bg);
  color: var(--color-success);
}

.pill-locked {
  background: rgba(245, 158, 11, 0.14);
  color: #fbbf24;
}

.pill-withdraw {
  background: var(--color-danger-bg);
  color: var(--color-danger);
}

.entry-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.35rem;
  flex-shrink: 0;
}

.entry-amount {
  font-size: 0.88rem;
  font-weight: 800;
  color: var(--text-primary);
}

.entry-amount.withdraw {
  color: var(--color-danger);
}

.delete-entry-btn {
  color: var(--text-muted);
  padding: 0.2rem;
  border-radius: 6px;
  transition: color 0.15s;
}

.delete-entry-btn:hover {
  color: var(--color-danger);
}
</style>
