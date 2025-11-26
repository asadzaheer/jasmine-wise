<template>
  <div class="max-w-4xl mx-auto px-4 py-6">
    <!-- Total Balance -->
    <div class="mb-6">
      <div class="text-sm text-wise-gray-600 mb-1">Total balance</div>
      <div class="flex items-center gap-3 mb-4">
        <h1 class="text-4xl font-bold">{{ totalBalance.toFixed(2) }} EUR</h1>
      </div>
      
      <!-- Action Buttons -->
      <div class="flex gap-3 mb-6">
        <button @click="openAddMoneyModal" class="btn-secondary">Add money</button>
        <button @click="openSpendMoneyModal" class="btn-secondary">Spend money</button>
      </div>
    </div>

    <!-- Currency Balances -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
      <BalanceCard 
        v-for="(balance, idx) in balances" 
        :key="`${balance.currency}-${balance.type}-${idx}`"
        :currency="balance.currency"
        :amount="balance.amount"
        :account-number="balance.accountNumber"
        :flag="balance.flag"
        :type="balance.type"
        :name="balance.name"
      />
    </div>

    <!-- Autopilot Quick Access -->
    <div class="mb-8">
      <div class="card bg-gradient-to-r from-wise-green/10 to-wise-blue/10 border-2 border-wise-green/30">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-xl font-bold mb-1">Cross-Border Autopilot</h2>
            <p class="text-sm text-wise-gray-600">
              Automate your multi-currency money flows
            </p>
            <p class="text-sm text-wise-gray-600 mt-2">
              <span class="font-semibold text-wise-green-dark">{{ activeRulesCount }} active rules</span>
            </p>
          </div>
          <router-link to="/rules">
            <button class="btn-primary">
              Manage Rules →
            </button>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Transactions -->
    <div>
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-xl font-bold">Transactions</h2>
        <button class="text-sm underline">See all</button>
      </div>
      
      <div class="bg-white border border-wise-gray-200 rounded-wise p-4">
        <TransactionItem 
          v-for="transaction in transactions" 
          :key="transaction.id"
          :transaction="transaction"
        />
      </div>
    </div>

    <!-- Add Money Modal -->
    <AddMoneyModal 
      :is-open="isAddMoneyModalOpen"
      mode="add"
      @close="closeAddMoneyModal"
      @add-money="handleAddMoney"
    />

    <!-- Spend Money Modal -->
    <AddMoneyModal 
      :is-open="isSpendMoneyModalOpen"
      mode="spend"
      @close="closeSpendMoneyModal"
      @add-money="handleSpendMoney"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useBalancesStore } from '@/stores/balances'
import { useRulesStore } from '@/stores/rules'
import BalanceCard from '@/components/BalanceCard.vue'
import TransactionItem from '@/components/TransactionItem.vue'
import AddMoneyModal from '@/components/AddMoneyModal.vue'

const balancesStore = useBalancesStore()
const rulesStore = useRulesStore()

const balances = computed(() => balancesStore.balances)
const transactions = computed(() => balancesStore.transactions)
const totalBalance = computed(() => balancesStore.totalBalance)
const activeRulesCount = computed(() => rulesStore.rules.filter(r => r.active).length)

// Modal state
const isAddMoneyModalOpen = ref(false)
const isSpendMoneyModalOpen = ref(false)

const openAddMoneyModal = () => {
  isAddMoneyModalOpen.value = true
}

const closeAddMoneyModal = () => {
  isAddMoneyModalOpen.value = false
}

const handleAddMoney = ({ amount, currency }) => {
  balancesStore.addTransaction(amount, currency)
}

const openSpendMoneyModal = () => {
  isSpendMoneyModalOpen.value = true
}

const closeSpendMoneyModal = () => {
  isSpendMoneyModalOpen.value = false
}

const handleSpendMoney = ({ amount, currency }) => {
  balancesStore.spendMoney(amount, currency)
}
</script>