<script setup lang="ts">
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
} from 'lucide-vue-next'
import TransactionModal from './components/TransactionModal.vue'
import MobileAccessModal from './components/MobileAccessModal.vue'
import BudgetModal from './components/BudgetModal.vue'
import MovementsModal from './components/MovementsModal.vue'
import WalletModal from './components/WalletModal.vue'
import { useTransactions } from './composables/useTransactions'

const route = useRoute()
const {
  transactions,
  budgets,
  categoryBudgetsSummary,
  isLoading,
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
</script>

<template>
  <div class="mobile-app-shell">
    <!-- Frame do Dispositivo Mobile (Otimizado para Smartphone e centralizado no Desktop) -->
    <div class="mobile-device-frame">
      <!-- Barra Superior Minimalista e Moderna (Dark Glass FinTech) -->
      <header class="app-topbar">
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
            <div class="sync-status">
              <span class="status-dot"></span>
              <span class="status-text">
                {{ connectedWallets.length > 0 ? 'Carteira Ativa' : 'Sincronizado' }}
              </span>
            </div>
          </div>
        </div>

        <div class="top-actions">
          <button
            type="button"
            class="top-action-btn wallet-btn"
            :class="{ active: isWalletModalOpen, 'has-wallet': connectedWallets.length > 0 }"
            title="Carteira do Celular (Google Wallet / Apple Pay)"
            @click="isWalletModalOpen = true"
          >
            <Smartphone :size="18" :stroke-width="2.2" />
            <span v-if="connectedWallets.length > 0" class="wallet-active-dot"></span>
          </button>

          <RouterLink
            to="/about"
            class="top-action-btn"
            :class="{ active: route.path === '/about' }"
            title="Sobre e Configurações"
          >
            <Info :size="18" :stroke-width="2.2" />
          </RouterLink>
        </div>
      </header>

      <!-- Conteúdo Principal Rolável -->
      <main class="mobile-screen-content">
        <RouterView />
      </main>

      <!-- Barra de Navegação Inferior Flutuante (Floating Capsule Dock) -->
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

        <!-- Botão Central Novo (FAB Índigo Elétrico com Plus) -->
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
  </div>
</template>

<style scoped>
.mobile-app-shell {
  min-height: 100vh;
  background-color: #030712;
  display: flex;
  justify-content: center;
  align-items: stretch;
  width: 100%;
}

/* Smartphone Frame Container */
.mobile-device-frame {
  width: 100%;
  max-width: 480px;
  min-height: 100vh;
  background-color: #0b0f19;
  display: flex;
  flex-direction: column;
  position: relative;
  box-shadow: 0 0 60px rgba(0, 0, 0, 0.9);
  border-left: 1px solid rgba(255, 255, 255, 0.05);
  border-right: 1px solid rgba(255, 255, 255, 0.05);
}

/* Topbar Dark Glass */
.app-topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: rgba(11, 15, 25, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  padding: 1rem 1.25rem 0.9rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.user-profile.clickable {
  cursor: pointer;
  transition: opacity 0.2s;
}

.user-profile.clickable:hover {
  opacity: 0.85;
}

.avatar-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(99, 102, 241, 0.2), rgba(139, 92, 246, 0.25));
  border: 1px solid rgba(99, 102, 241, 0.35);
  color: #818cf8;
  display: flex;
  align-items: center;
  justify-content: center;
}

.greeting-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 0.98rem;
  font-weight: 700;
  color: #ffffff;
  line-height: 1.2;
}

.sync-status {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 0.15rem;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 8px rgba(16, 185, 129, 0.8);
}

.status-text {
  font-size: 0.68rem;
  color: #94a3b8;
  font-weight: 500;
}

.top-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.top-action-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  transition: all 0.2s;
}

.top-action-btn:hover,
.top-action-btn.active {
  background: rgba(99, 102, 241, 0.15);
  border-color: rgba(99, 102, 241, 0.35);
  color: #818cf8;
}

.wallet-btn {
  position: relative;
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

/* Screen Content */
.mobile-screen-content {
  flex: 1;
  padding: 1.25rem 1.15rem 7.5rem;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

/* Floating Capsule Dock (Modern Floating Dock) */
.floating-dock {
  position: fixed;
  bottom: calc(14px + var(--sab));
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 32px);
  max-width: 430px;
  background: rgba(17, 24, 39, 0.94);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 999px;
  padding: 0.4rem 0.8rem;
  display: flex;
  align-items: center;
  justify-content: space-around;
  z-index: 50;
  box-shadow:
    0 16px 40px rgba(0, 0, 0, 0.65),
    0 0 20px rgba(99, 102, 241, 0.08);
}

.dock-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
  color: #94a3b8;
  font-size: 0.65rem;
  font-weight: 600;
  text-decoration: none;
  padding: 0.4rem 0.6rem;
  border-radius: 999px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  user-select: none;
}

.dock-tab:active {
  transform: scale(0.92);
}

.dock-tab.active,
.dock-tab.router-link-exact-active {
  color: #ffffff;
}

.dock-tab.active .tab-icon,
.dock-tab.router-link-exact-active .tab-icon {
  color: #818cf8;
}

.tab-icon {
  transition: transform 0.2s;
}

/* Center FAB - Electric Indigo */
.dock-center-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.center-fab {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 8px 24px rgba(99, 102, 241, 0.45),
    0 2px 6px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.2s ease;
}

.center-fab:hover {
  box-shadow:
    0 10px 28px rgba(99, 102, 241, 0.6),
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
