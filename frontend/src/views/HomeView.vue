<script setup lang="ts">
import { ref } from 'vue'
import SummaryCards from '../components/SummaryCards.vue'
import { useTransactions } from '../composables/useTransactions'
import { useNotes } from '../composables/useNotes'
import { useTheme } from '../composables/useTheme'
import { useDeviceSync } from '../composables/useDeviceSync'

const {
  transactions,
  totalSalary,
  totalInvestment,
  budgetExpense,
  totalGeneralExpense,
  totalIncome,
  totalExpense,
  balance,
  totalBudget,
  budgetRemaining,
  isTotalOverBudget,
  error,
  isBudgetModalOpen,
  isMovementsModalOpen,
  isWalletModalOpen,
  connectedWallets,
  openNewTransaction,
} = useTransactions()

const { isNotesModalOpen, uncompletedCount } = useNotes()
const { isThemeModalOpen } = useTheme()
const { isSyncModalOpen, syncCode } = useDeviceSync()

const isPrivate = ref(false)

function togglePrivacy() {
  isPrivate.value = !isPrivate.value
}
</script>

<template>
  <div class="mobile-home-container">
    <!-- Banner de erro amigável se houver falha de rede -->
    <div v-if="error" class="error-banner">
      <span>⚠️ {{ error }}</span>
    </div>

    <!-- Tela Inicial: Conta FINANCONTROL com Métricas e Atalhos Inteligentes -->
    <SummaryCards
      :balance="balance"
      :total-income="totalIncome"
      :total-salary="totalSalary"
      :total-investment="totalInvestment"
      :budget-expense="budgetExpense"
      :total-general-expense="totalGeneralExpense"
      :total-expense="totalExpense"
      :total-budget="totalBudget"
      :budget-remaining="budgetRemaining"
      :is-total-over-budget="isTotalOverBudget"
      :is-private="isPrivate"
      :recent-transactions="transactions"
      :connected-wallets-count="connectedWallets.length"
      :notes-count="uncompletedCount"
      :sync-code="syncCode"
      @toggle-privacy="togglePrivacy"
      @open-modal="openNewTransaction"
      @open-budget-modal="isBudgetModalOpen = true"
      @open-movements-modal="isMovementsModalOpen = true"
      @open-wallet-modal="isWalletModalOpen = true"
      @open-notes-modal="isNotesModalOpen = true"
      @open-theme-modal="isThemeModalOpen = true"
      @open-sync-modal="isSyncModalOpen = true"
    />
  </div>
</template>

<style scoped>
.mobile-home-container {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.error-banner {
  background: rgba(244, 63, 94, 0.15);
  border: 1px solid rgba(244, 63, 94, 0.35);
  color: #fb7185;
  padding: 0.75rem 1rem;
  border-radius: 14px;
  font-size: 0.82rem;
  font-weight: 600;
  text-align: center;
}
</style>
