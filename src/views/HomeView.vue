<script setup lang="ts">
import SummaryCards from '../components/SummaryCards.vue'
import TransactionForm from '../components/TransactionForm.vue'
import TransactionList from '../components/TransactionList.vue'
import { useTransactions } from '../composables/useTransactions'

const {
  transactions,
  totalIncome,
  totalExpense,
  balance,
  addTransaction,
  removeTransaction,
} = useTransactions()
</script>

<template>
  <div class="home-container">
    <!-- Cards de Resumo -->
    <SummaryCards
      :balance="balance"
      :total-income="totalIncome"
      :total-expense="totalExpense"
    />

    <!-- Grade Principal: Formulário + Histórico -->
    <div class="main-grid">
      <section class="form-section">
        <TransactionForm @add="addTransaction" />
      </section>

      <section class="list-section">
        <TransactionList
          :transactions="transactions"
          @remove="removeTransaction"
        />
      </section>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  display: flex;
  flex-direction: column;
}

.main-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 900px) {
  .main-grid {
    grid-template-columns: 380px 1fr;
    align-items: start;
  }
}
</style>
