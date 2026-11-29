<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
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
  Link2,
  LogOut,
  Users,
  ShieldCheck,
  Moon,
  Sun,
} from 'lucide-vue-next'
import TransactionModal from './components/TransactionModal.vue'
import MobileAccessModal from './components/MobileAccessModal.vue'
import BudgetModal from './components/BudgetModal.vue'
import MovementsModal from './components/MovementsModal.vue'
import WalletModal from './components/WalletModal.vue'
import NotesModal from './components/NotesModal.vue'
import SyncDevicesModal from './components/SyncDevicesModal.vue'
import AuthEntryView from './components/AuthEntryView.vue'
import JointAccountView from './components/JointAccountView.vue'
import JointInvestmentModal from './components/JointInvestmentModal.vue'
import UserManagementModal from './components/UserManagementModal.vue'
import { useTransactions } from './composables/useTransactions'
import { useTheme } from './composables/useTheme'
import { useNotes } from './composables/useNotes'
import { useDeviceSync } from './composables/useDeviceSync'
import { useAuth } from './composables/useAuth'
import { useJointAccount } from './composables/useJointAccount'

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
  reloadForActiveUser,
} = useTransactions()

const { currentMode, setMode, initTheme, syncAccentByBalance } = useTheme()

function toggleNightMode() {
  setMode(currentMode.value === 'dark' ? 'light' : 'dark')
}
const { isNotesModalOpen, uncompletedCount, reloadNotesForActiveUser } = useNotes()
const { isSyncModalOpen, syncCode, initDeviceSync } = useDeviceSync()
const { activeMode, currentUserId, currentUserName, isCurrentUserMaster, exitToEntry } = useAuth()
const { isJointModalOpen, openJointModal, closeJointModal } = useJointAccount()
const isUserManagementOpen = ref(false)
const isSidebarOpen = ref(false)

watch(currentUserId, () => {
  reloadForActiveUser()
  reloadNotesForActiveUser()
})

watch(activeMode, () => {
  isSidebarOpen.value = false
})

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
      <!-- Tela Inicial de Acesso (Login ou Conta Conjunta) -->
      <AuthEntryView v-if="activeMode === 'entry'" />

      <!-- App Principal (Controle de Gastos ou Conta Conjunta) -->
      <template v-else>
        <!-- Barra Superior Responsiva (Fixa no Topo) -->
        <header class="app-topbar">
          <div class="app-topbar-inner">
            <div
              class="user-profile clickable"
              :title="isSidebarOpen ? 'Fechar menu lateral' : 'Abrir menu lateral'"
              @click="isSidebarOpen = !isSidebarOpen"
            >
              <div class="avatar-circle" :class="{ active: isSidebarOpen }">
                <Users v-if="activeMode === 'joint'" :size="18" :stroke-width="2.2" />
                <Wallet v-else :size="18" :stroke-width="2.2" />
              </div>
              <div class="greeting-info">
                <span class="user-name">
                  {{ activeMode === 'joint' ? 'Conta Conjunta' : `Olá, ${currentUserName}` }}
                </span>
                <div
                  v-if="activeMode === 'personal'"
                  class="sync-status"
                  @click.stop="isSyncModalOpen = true"
                  title="Gerenciar Sincronização PC e Celular"
                >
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
                <div v-else class="sync-status">
                  <span class="status-dot"></span>
                  <span class="status-text">Divisão 30% Livre • 70% Não Mexer</span>
                </div>
              </div>
            </div>

            <div class="top-actions">
              <!-- Botão Modo Noturno -->
              <button
                type="button"
                class="top-action-btn"
                :class="{ active: currentMode === 'dark' }"
                :title="currentMode === 'dark' ? 'Ativar modo claro' : 'Ativar modo noturno'"
                @click="toggleNightMode"
              >
                <Sun v-if="currentMode === 'dark'" :size="17" :stroke-width="2.2" />
                <Moon v-else :size="17" :stroke-width="2.2" />
              </button>

              <template v-if="activeMode === 'personal'">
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
              </template>

              <template v-if="activeMode === 'personal'">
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
              </template>
            </div>
          </div>
        </header>

        <!-- Conteúdo Principal Responsivo -->
        <main class="mobile-screen-content">
          <JointAccountView v-if="activeMode === 'joint'" />
          <RouterView v-else />
        </main>

        <!-- Backdrop para fechar barra lateral ao tocar fora -->
        <transition name="modal-fade">
          <div
            v-if="isSidebarOpen"
            class="sidebar-backdrop"
            @click="isSidebarOpen = false"
          ></div>
        </transition>

        <!-- Barra de Navegação Lateral (oculta por padrão, abre ao clicar na carteira) -->
        <transition name="sidebar-slide">
          <aside v-if="isSidebarOpen" class="side-dock" aria-label="Navegação principal">
            <template v-if="activeMode === 'personal'">
              <!-- Tab: Início -->
              <RouterLink
                to="/"
                class="dock-tab"
                :class="{ active: route.path === '/' }"
                @click="isSidebarOpen = false"
              >
                <Home :size="20" :stroke-width="route.path === '/' ? 2.5 : 2" class="tab-icon" />
                <span class="tab-label">Início</span>
              </RouterLink>

              <!-- Tab: Dashboard -->
              <RouterLink
                to="/dashboard"
                class="dock-tab"
                :class="{ active: route.path === '/dashboard' }"
                @click="isSidebarOpen = false"
              >
                <BarChart3 :size="20" :stroke-width="route.path === '/dashboard' ? 2.5 : 2" class="tab-icon" />
                <span class="tab-label">Dashboard</span>
              </RouterLink>

              <!-- Tab: Metas -->
              <button
                type="button"
                class="dock-tab"
                :class="{ active: isBudgetModalOpen }"
                @click="isBudgetModalOpen = true; isSidebarOpen = false"
              >
                <Target :size="20" :stroke-width="isBudgetModalOpen ? 2.5 : 2" class="tab-icon" />
                <span class="tab-label">Metas</span>
              </button>

              <!-- Tab: Extrato -->
              <button
                type="button"
                class="dock-tab"
                :class="{ active: isMovementsModalOpen }"
                @click="isMovementsModalOpen = true; isSidebarOpen = false"
              >
                <Receipt :size="20" :stroke-width="isMovementsModalOpen ? 2.5 : 2" class="tab-icon" />
                <span class="tab-label">Extrato</span>
              </button>
            </template>

            <template v-else>
              <button type="button" class="dock-tab active" @click="isSidebarOpen = false">
                <Users :size="20" :stroke-width="2.5" class="tab-icon" />
                <span class="tab-label">Conjunta</span>
              </button>
            </template>

            <!-- Botão Gerenciar Usuários (Apenas Usuário Master) -->
            <button
              v-if="activeMode === 'personal' && isCurrentUserMaster"
              type="button"
              class="dock-tab"
              :class="{ active: isUserManagementOpen }"
              title="Gerenciar Usuários (Master)"
              @click="isUserManagementOpen = true; isSidebarOpen = false"
            >
              <ShieldCheck :size="20" :stroke-width="isUserManagementOpen ? 2.5 : 2" class="tab-icon" />
              <span class="tab-label">Master</span>
            </button>

            <!-- Botão Sair / Trocar Modo -->
            <button
              type="button"
              class="dock-tab dock-exit-btn"
              title="Voltar para tela inicial"
              @click="isSidebarOpen = false; exitToEntry()"
            >
              <LogOut :size="19" :stroke-width="2.1" class="tab-icon" />
              <span class="tab-label">Sair</span>
            </button>
          </aside>
        </transition>

        <!-- Botão Flutuante (+) no Canto Inferior Direito -->
        <button
          type="button"
          class="floating-fab"
          :title="activeMode === 'joint' ? 'Adicionar Valor Investido' : 'Nova Movimentação'"
          :aria-label="activeMode === 'joint' ? 'Adicionar Valor Investido' : 'Nova Movimentação'"
          @click="activeMode === 'joint' ? openJointModal() : openNewTransaction()"
        >
          <Plus :size="26" :stroke-width="2.8" />
        </button>
      </template>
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

    <!-- Modal: Novo Aporte Conta Conjunta -->
    <transition name="modal-fade">
      <JointInvestmentModal
        v-if="isJointModalOpen"
        @close="closeJointModal"
      />
    </transition>

    <!-- Modal: Gerenciar Usuários (Master) -->
    <transition name="modal-fade">
      <UserManagementModal
        v-if="isUserManagementOpen"
        @close="isUserManagementOpen = false"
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
  --topbar-height: calc(58px + var(--sat));
  --sidebar-width: 62px;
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
  position: fixed;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  z-index: 50;
  width: 100%;
  max-width: 460px;
  height: var(--topbar-height);
  display: flex;
  align-items: center;
  background: var(--bg-surface-glass, rgba(11, 15, 25, 0.88));
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  padding: calc(0.6rem + var(--sat)) max(0.85rem, var(--sar)) 0.6rem max(0.85rem, var(--sal));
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
  transition: transform 0.2s ease, background 0.2s ease, color 0.2s ease;
}

.avatar-circle.active {
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1, #8b5cf6));
  color: #ffffff;
  transform: scale(1.05);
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

/* Screen Content (Formato Celular com Rolagem Vertical + Espaço para Topbar) */
.mobile-screen-content {
  flex: 1;
  width: 100%;
  padding: calc(var(--topbar-height) + 0.9rem) max(0.85rem, var(--sar)) calc(5.75rem + var(--sab)) max(0.85rem, var(--sal));
  -webkit-overflow-scrolling: touch;
  min-width: 0;
}

.sidebar-backdrop {
  position: fixed;
  top: var(--topbar-height);
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 460px;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(2px);
  z-index: 44;
}

/* Barra de Navegação Lateral (drawer sobreposto à esquerda) */
.side-dock {
  position: fixed;
  top: var(--topbar-height);
  bottom: 0;
  left: max(0px, calc(50% - 230px));
  width: var(--sidebar-width);
  background: var(--bg-surface-glass, rgba(17, 24, 39, 0.96));
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border-right: 1px solid var(--primary-border, rgba(255, 255, 255, 0.08));
  padding: 0.75rem 0.3rem calc(0.75rem + var(--sab)) max(0.3rem, var(--sal));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 0.5rem;
  z-index: 48;
  overflow-y: auto;
  box-shadow:
    8px 0 28px rgba(0, 0, 0, 0.35),
    0 0 20px var(--primary-subtle, rgba(99, 102, 241, 0.08));
}

.sidebar-slide-enter-active,
.sidebar-slide-leave-active {
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
}

.sidebar-slide-enter-from,
.sidebar-slide-leave-to {
  transform: translateX(-100%);
  opacity: 0;
}

.dock-tab {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.22rem;
  color: var(--text-secondary, #94a3b8);
  font-size: 0.62rem;
  font-weight: 600;
  text-decoration: none;
  padding: 0.55rem 0.2rem;
  border-radius: 14px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
  min-width: 0;
  text-align: center;
}

.dock-tab:hover {
  background: var(--bg-row-subtle, rgba(255, 255, 255, 0.04));
  color: var(--text-primary, #ffffff);
}

.dock-tab:active {
  transform: scale(0.92);
}

.dock-tab.active,
.dock-tab.router-link-exact-active {
  color: var(--text-primary, #ffffff);
  background: var(--primary-subtle, rgba(99, 102, 241, 0.14));
}

.dock-tab.active .tab-icon,
.dock-tab.router-link-exact-active .tab-icon {
  color: var(--color-primary, #818cf8);
}

.tab-icon {
  transition: transform 0.2s;
  flex-shrink: 0;
}

.tab-label {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.dock-exit-btn {
  margin-top: auto;
  color: var(--text-muted, #64748b);
}

.dock-exit-btn:hover {
  color: var(--color-danger, #f43f5e);
}

/* Botão Flutuante (+) no Canto Inferior Direito */
.floating-fab {
  position: fixed;
  bottom: calc(1.25rem + var(--sab));
  right: max(1rem, calc(50% - 230px + 1rem));
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--primary-gradient, linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%));
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 55;
  box-shadow:
    0 8px 24px var(--primary-glow, rgba(99, 102, 241, 0.45)),
    0 3px 10px rgba(0, 0, 0, 0.35);
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
}

@media (min-width: 390px) {
  .mobile-device-frame {
    --topbar-height: calc(66px + var(--sat));
    --sidebar-width: 68px;
  }

  .app-topbar {
    padding: calc(0.7rem + var(--sat)) max(1rem, var(--sar)) 0.7rem max(1rem, var(--sal));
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
    padding: calc(var(--topbar-height) + 1rem) max(1rem, var(--sar)) calc(6rem + var(--sab)) max(1rem, var(--sal));
  }

  .dock-tab {
    font-size: 0.66rem;
    padding: 0.6rem 0.25rem;
  }

  .floating-fab {
    width: 56px;
    height: 56px;
  }
}

.floating-fab:hover {
  transform: translateY(-2px) scale(1.04);
  box-shadow:
    0 12px 28px var(--primary-glow, rgba(99, 102, 241, 0.6)),
    0 4px 12px rgba(0, 0, 0, 0.35);
}

.floating-fab:active {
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
