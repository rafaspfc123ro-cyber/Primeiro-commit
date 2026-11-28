<script setup lang="ts">
import { onMounted, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import {
  Wallet,
  Home,
  BarChart3,
  Receipt,
  Plus,
  Info,
  Target,
  Smartphone,
  StickyNote,
  Palette,
  Link2,
} from 'lucide-vue-next'
import TransactionModal from './components/TransactionModal.vue'
import MobileAccessModal from './components/MobileAccessModal.vue'
import BudgetModal from './components/BudgetModal.vue'
import MovementsModal from './components/MovementsModal.vue'
import WalletModal from './components/WalletModal.vue'
import ThemeModal from './components/ThemeModal.vue'
import NotesModal from './components/NotesModal.vue'
import SyncDevicesModal from './components/SyncDevicesModal.vue'
import { useTransactions } from './composables/useTransactions'
import { useTheme } from './composables/useTheme'
import { useNotes } from './composables/useNotes'
import { useDeviceSync } from './composables/useDeviceSync'

const route = useRoute()
const {
  transactions,
  budgets,
  categoryBudgetsSummary,
  balance,
  isLoading,
  isBackendOnline,
  pendingSyncCount,
  isAddModalOpen,
  isQrModalOpen,
  isBudgetModalOpen,
  isMovementsModalOpen,
  isWalletModalOpen,
  connectedWallets,
  openNewTransaction,
  closeTransactionModal,
  removeTransaction,
} = useTransactions()

const { isThemeModalOpen, initTheme, syncAccentByBalance } = useTheme()
const { isNotesModalOpen, uncompletedCount } = useNotes()
const { isSyncModalOpen, syncCode, initDeviceSync } = useDeviceSync()

watch(
  balance,
  (val) => {
    syncAccentByBalance(val)
  },
  { immediate: true }
)

onMounted(() => {
  initTheme()
  syncAccentByBalance(balance.value)
  initDeviceSync()
})
</script>

<template>
  <div class="mobile-app-shell">
    <div class="mobile-device-frame">
      <!-- Barra Superior Responsiva (Mobile-First + Safe Area) -->
      <header class="app-topbar">
        <div class="app-topbar-inner">
          <div
            class="user-profile clickable"
            title="Ver Carteira do Celular"
            @click="isWalletModalOpen = true"
          >
            <div class="avatar-circle">
              <Wallet :size="18" :stroke-width="2.2" />
            </div>
            <div class="greeting-info">
              <span class="user-name">Olá, Usuário</span>
              <div class="sync-status" @click.stop="isSyncModalOpen = true" title="Gerenciar Sincronização PC e Celular">
                <span class="status-dot" :class="{ offline: !isBackendOnline }"></span>
                <span class="status-text">
                  <template v-if="!isBackendOnline">
                    Offline{{ pendingSyncCount > 0 ? ` (${pendingSyncCount} pend.)` : '' }}
                  </template>
                  <template v-else-if="syncCode">
                    Vinculado • {{ syncCode }}
                  </template>
                  <template v-else>
                    Sincronizado
                  </template>
                </span>
              </div>
            </div>
          </div>

          <div class="top-actions">
            <!-- Botão Vincular Celular & PC / Backup -->
            <button
              type="button"
              class="top-action-btn sync-btn"
              :class="{ active: isSyncModalOpen }"
              title="Vincular Celular & PC / Backup"
              @click="isSyncModalOpen = true"
            >
              <Link2 :size="17" :stroke-width="2.2" />
            </button>
            <!-- Botão Nota / Lembretes -->
            <button
              type="button"
              class="top-action-btn notes-btn"
              :class="{ active: isNotesModalOpen }"
              title="Notas & Lembretes Financeiros"
              @click="isNotesModalOpen = true"
            >
              <StickyNote :size="17" :stroke-width="2.2" />
              <span v-if="uncompletedCount > 0" class="notes-badge-dot">{{ uncompletedCount }}</span>
            </button>

            <!-- Botão Alterar Cor e Modo do App -->
            <button
              type="button"
              class="top-action-btn theme-btn"
              :class="{ active: isThemeModalOpen }"
              title="Alterar Cor e Modo do App"
              @click="isThemeModalOpen = true"
            >
              <Palette :size="17" :stroke-width="2.2" />
            </button>

            <!-- Carteira Mobile -->
            <button
              type="button"
              class="top-action-btn wallet-btn"
              :class="{ active: isWalletModalOpen, 'has-wallet': connectedWallets.length > 0 }"
              title="Carteira do Celular (Google Wallet / Apple Pay)"
              @click="isWalletModalOpen = true"
            >
              <Smartphone :size="17" :stroke-width="2.2" />
              <span v-if="connectedWallets.length > 0" class="wallet-active-dot"></span>
            </button>

            <RouterLink
              to="/about"
              class="top-action-btn"
              :class="{ active: route.path === '/about' }"
              title="Sobre e Configurações"
            >
              <Info :size="17" :stroke-width="2.2" />
            </RouterLink>
          </div>
        </div>
      </header>

      <!-- Conteúdo Principal Responsivo -->
      <main class="mobile-screen-content">
        <RouterView />
      </main>

      <!-- Barra de Navegação Inferior Flutuante Estilo iOS -->
      <nav class="floating-dock">
        <!-- Tab: Início -->
        <RouterLink to="/" class="dock-tab" :class="{ active: route.path === '/' }">
          <Home :size="20" :stroke-width="route.path === '/' ? 2.5 : 2" class="tab-icon" />
          <span class="tab-label">Início</span>
        </RouterLink>

        <!-- Tab: Dashboard -->
        <RouterLink to="/dashboard" class="dock-tab" :class="{ active: route.path === '/dashboard' }">
          <BarChart3 :size="20" :stroke-width="route.path === '/dashboard' ? 2.5 : 2" class="tab-icon" />
          <span class="tab-label">Dashboard</span>
        </RouterLink>

        <!-- Botão Central Novo (FAB com Plus) -->
        <div class="dock-center-wrap">
          <button
            type="button"
            class="center-fab"
            title="Nova Movimentação"
            @click="openNewTransaction"
          >
            <Plus :size="24" :stroke-width="2.8" />
          </button>
        </div>

        <!-- Tab: Metas -->
        <button
          type="button"
          class="dock-tab"
          :class="{ active: isBudgetModalOpen }"
          @click="isBudgetModalOpen = true"
        >
          <Target :size="20" :stroke-width="isBudgetModalOpen ? 2.5 : 2" class="tab-icon" />
          <span class="tab-label">Metas</span>
        </button>

        <!-- Tab: Extrato -->
        <button
          type="button"
          class="dock-tab"
          :class="{ active: isMovementsModalOpen }"
          @click="isMovementsModalOpen = true"
        >
          <Receipt :size="20" :stroke-width="isMovementsModalOpen ? 2.5 : 2" class="tab-icon" />
          <span class="tab-label">Extrato</span>
        </button>
      </nav>
    </div>

    <!-- Modal: Nova Transação ou Edição -->
    <transition name="modal-fade">
      <TransactionModal
        v-if="isAddModalOpen"
        @close="closeTransactionModal"
      />
    </transition>

    <!-- Modal: Orçamento por Categoria -->
    <transition name="modal-fade">
      <BudgetModal
        v-if="isBudgetModalOpen"
        :initial-budgets="budgets"
        :summaries="categoryBudgetsSummary"
        @close="isBudgetModalOpen = false"
      />
    </transition>

    <!-- Modal: Movimentações (Extrato) -->
    <transition name="modal-fade">
      <MovementsModal
        v-if="isMovementsModalOpen"
        :transactions="transactions"
        :is-loading="isLoading"
        @close="isMovementsModalOpen = false"
        @remove="removeTransaction"
      />
    </transition>

    <!-- Modal: Acessar no Celular (QR Code) -->
    <transition name="modal-fade">
      <MobileAccessModal
        v-if="isQrModalOpen"
        @close="isQrModalOpen = false"
      />
    </transition>

    <!-- Modal: Carteira do Celular (Google Pay / Apple Pay) -->
    <transition name="modal-fade">
      <WalletModal
        v-if="isWalletModalOpen"
        @close="isWalletModalOpen = false"
      />
    </transition>

    <!-- Modal: Cores e Modo de Exibição -->
    <transition name="modal-fade">
      <ThemeModal
        v-if="isThemeModalOpen"
        @close="isThemeModalOpen = false"
      />
    </transition>

    <!-- Modal: Notas & Lembretes -->
    <transition name="modal-fade">
      <NotesModal
        v-if="isNotesModalOpen"
        @close="isNotesModalOpen = false"
      />
    </transition>

    <!-- Modal: Vincular Celular & PC / Backup -->
    <transition name="modal-fade">
      <SyncDevicesModal
        v-if="isSyncModalOpen"
        @close="isSyncModalOpen = false"
      />
    </transition>
  </div>
</template>

<style scoped>
.mobile-app-shell {
  min-height: 100vh;
  min-height: 100dvh;
  background-color: var(--bg-app-shell, #030712);
  display: flex;
  justify-content: center;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
  transition: background-color 0.3s ease;
}

/* Formato para celular com rolagem vertical fluida */
.mobile-device-frame {
  width: 100%;
  max-width: 460px;
  min-height: 100vh;
  min-height: 100dvh;
  background-color: var(--bg-app, #0b0f19);
  display: flex;
  flex-direction: column;
  position: relative;
  transition: background-color 0.3s ease;
}

@media (min-width: 461px) {
  .mobile-device-frame {
    box-shadow: 0 0 50px rgba(0, 0, 0, 0.55);
    border-left: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.06));
    border-right: 1px solid var(--border-subtle, rgba(255, 255, 255, 0.06));
  }
}

/* Topbar Glass Fixa no Topo com Safe Area */
.app-topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  width: 100%;
  background: var(--bg-surface-glass, rgba(11, 15, 25, 0.88));
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  padding: calc(0.7rem + var(--sat)) max(0.85rem, var(--sar)) 0.7rem max(0.85rem, var(--sal));
  border-bottom: 1px solid var(--card-border, rgba(255, 255, 255, 0.06));
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  transition: background-color 0.3s ease, border-color 0.3s ease;
}

.app-topbar-inner {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  min-width: 0;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
  flex: 1;
}

.user-profile.clickable {
  cursor: pointer;
  transition: opacity 0.2s;
}

.user-profile.clickable:hover {
  opacity: 0.85;
}

.avatar-circle {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--primary-subtle, rgba(99, 102, 241, 0.2));
  border: 1px solid var(--primary-border, rgba(99, 102, 241, 0.35));
  color: var(--color-primary-light, #818cf8);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.greeting-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.user-name {
  font-size: clamp(0.86rem, 3.2vw, 1.05rem);
  font-weight: 700;
  color: var(--text-primary, #ffffff);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sync-status {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  margin-top: 0.12rem;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color-primary, #10b981);
  box-shadow: 0 0 8px var(--primary-glow, rgba(16, 185, 129, 0.8));
  flex-shrink: 0;
}

.status-dot.offline {
  background: #f59e0b;
  box-shadow: 0 0 8px rgba(245, 158, 11, 0.8);
}

.status-text {
  font-size: clamp(0.62rem, 2.2vw, 0.72rem);
  color: var(--text-secondary, #94a3b8);
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
}

.top-action-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--bg-surface-elevated, rgba(255, 255, 255, 0.05));
  border: 1px solid var(--card-border, rgba(255, 255, 255, 0.08));
  color: var(--text-secondary, #94a3b8);
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: all 0.2s;
}

.top-action-btn:hover,
.top-action-btn.active {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.15));
  border-color: var(--primary-border, rgba(99, 102, 241, 0.35));
  color: var(--color-primary-light, #818cf8);
}

.notes-btn,
.theme-btn,
.wallet-btn {
  position: relative;
}

.notes-btn:hover,
.notes-btn.active {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.18));
  border-color: var(--primary-border, rgba(99, 102, 241, 0.4));
  color: var(--color-primary-light, #818cf8);
}

.theme-btn:hover,
.theme-btn.active {
  background: var(--primary-subtle, rgba(99, 102, 241, 0.18));
  border-color: var(--color-primary, rgba(99, 102, 241, 0.4));
  color: var(--color-primary-light, #818cf8);
}

.notes-badge-dot {
  position: absolute;
  top: -3px;
  right: -3px;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--color-primary, #8b5cf6);
  color: #ffffff;
  font-size: 0.6rem;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 8px var(--primary-glow, rgba(139, 92, 246, 0.8));
}

.wallet-active-dot {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 8px #34d399;
}

.top-action-btn:active {
  transform: scale(0.92);
}

@media (max-width: 374px) {
  .avatar-circle {
    width: 32px;
    height: 32px;
  }

  .top-actions {
    gap: 0.25rem;
  }

  .top-action-btn {
    width: 30px;
    height: 30px;
  }
}

/* Screen Content (Formato Celular com Rolagem Vertical) */
.mobile-screen-content {
  flex: 1;
  width: 100%;
  padding: 0.9rem max(0.85rem, var(--sar)) calc(6.5rem + var(--sab)) max(0.85rem, var(--sal));
  -webkit-overflow-scrolling: touch;
  min-width: 0;
}

/* Barra de Navegação Inferior Fixa (Largura do formato celular + Safe Area) */
.floating-dock {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 460px;
  background: var(--bg-surface-glass, rgba(17, 24, 39, 0.96));
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border-top: 1px solid var(--primary-border, rgba(255, 255, 255, 0.08));
  border-radius: 20px 20px 0 0;
  padding: 0.4rem max(0.5rem, var(--sal)) calc(0.45rem + var(--sab)) max(0.5rem, var(--sar));
  display: flex;
  align-items: center;
  justify-content: space-around;
  z-index: 50;
  box-shadow:
    0 -8px 32px rgba(0, 0, 0, 0.4),
    0 0 20px var(--primary-subtle, rgba(99, 102, 241, 0.1));
}

.dock-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.2rem;
  color: var(--text-secondary, #94a3b8);
  font-size: clamp(0.62rem, 2.2vw, 0.72rem);
  font-weight: 600;
  text-decoration: none;
  padding: 0.35rem 0.45rem;
  border-radius: 14px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
  min-width: 0;
}

.dock-tab:active {
  transform: scale(0.92);
}

.dock-tab.active,
.dock-tab.router-link-exact-active {
  color: var(--text-primary, #ffffff);
}

.dock-tab.active .tab-icon,
.dock-tab.router-link-exact-active .tab-icon {
  color: var(--color-primary, #818cf8);
}

.tab-icon {
  transition: transform 0.2s;
}

/* Center FAB - Electric Accent */
.dock-center-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.center-fab {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%));
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 8px 24px var(--primary-glow, rgba(99, 102, 241, 0.45)),
    0 2px 6px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
}

@media (min-width: 390px) {
  .app-topbar {
    padding: calc(0.8rem + var(--sat)) max(1rem, var(--sar)) 0.8rem max(1rem, var(--sal));
  }

  .avatar-circle {
    width: 40px;
    height: 40px;
  }

  .top-actions {
    gap: 0.45rem;
  }

  .top-action-btn {
    width: 38px;
    height: 38px;
  }

  .mobile-screen-content {
    padding: 1rem max(1rem, var(--sar)) calc(6.5rem + var(--sab)) max(1rem, var(--sal));
  }

  .center-fab {
    width: 52px;
    height: 52px;
  }
}

.center-fab:hover {
  box-shadow:
    0 10px 28px var(--primary-glow, rgba(99, 102, 241, 0.6)),
    0 4px 10px rgba(0, 0, 0, 0.35);
}

.center-fab:active {
  transform: scale(0.9);
}

/* Modal transitions */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.25s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}
</style>
