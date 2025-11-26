<template>
  <div class="max-w-2xl mx-auto px-4 py-6">
    <button @click="$router.push('/rules')" class="mb-4 text-wise-blue hover:underline">
      ← Back
    </button>

    <div v-if="rule">
      <h1 class="text-3xl font-bold mb-6">{{ rule.name }}</h1>

      <!-- Trigger -->
      <div class="mb-6">
        <h2 class="text-sm font-semibold text-wise-gray-600 mb-2">Trigger</h2>
        <div class="card">
          <p>{{ getTriggerText(rule) }}</p>
        </div>
      </div>

      <!-- Conditions -->
      <div class="mb-6" v-if="rule.threshold">
        <h2 class="text-sm font-semibold text-wise-gray-600 mb-2">Conditions</h2>
        <div class="card">
          <p>Amount {{ rule.trigger === 'balance_above' ? '>' : '<' }} {{ formatAmount(rule.threshold, rule.triggerCurrency) }}</p>
        </div>
      </div>

      <!-- Actions -->
      <div class="mb-6">
        <h2 class="text-sm font-semibold text-wise-gray-600 mb-2">Actions</h2>
        <div class="card space-y-2">
          <div v-for="(action, idx) in rule.actions" :key="idx">
            {{ getActionText(action) }}
          </div>
        </div>
      </div>

      <!-- Flow Preview -->
      <!--<div class="mb-6">
        <h2 class="text-sm font-semibold text-wise-gray-600 mb-2">Flow Preview</h2>
        <div class="card bg-wise-blue/10 border-2 border-wise-blue/30">
          <div class="text-center font-semibold mb-3">
            {{ rule.triggerCurrency }} {{ rule.trigger === 'incoming_payment' ? 'Salary' : 'Balance' }}
          </div>
          <div class="space-y-1 text-sm">
            <div v-for="(action, idx) in rule.actions" :key="idx">
              → {{ action.percentage }}% → {{ action.toCurrency || action.toJar }}
            </div>
          </div>
        </div>
      </div> -->

      <!-- Activity Log -->
      <div class="mb-6">
        <h2 class="text-sm font-semibold text-wise-gray-600 mb-2">Activity Log</h2>
        <div v-if="rule.activityLog && rule.activityLog.length > 0" class="card space-y-3">
          <div v-for="(log, idx) in rule.activityLog" :key="idx" class="pb-3 border-b border-wise-gray-200 last:border-b-0">
            <div class="font-medium mb-1">{{ log.date }} - {{ log.description }}</div>
            <div v-if="log.actions && log.actions.length > 0" class="text-sm text-wise-gray-600 ml-4 space-y-1">
              <div v-for="(action, i) in log.actions" :key="i">
                <span v-if="action.type === 'convert'">
                  • Converted {{ formatAmount(action.amount, action.from) }} → 
                  {{ formatAmount(action.convertedAmount, action.to) }} 
                  (rate: {{ action.rate }})
                </span>
                <span v-if="action.type === 'move'">
                  • Moved {{ formatAmount(action.amount, action.currency) }} → {{ action.to }}
                </span>
                <span v-if="action.type === 'move_from_jar'">
                  • Moved {{ formatAmount(action.amount, action.currency) }} from jar "{{ action.from }}" to account
                </span>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="card text-sm text-wise-gray-500 text-center py-4">
          No activity yet
        </div>
      </div>

      <!-- Actions -->
      <div class="flex gap-3">
        <button @click="editRule" class="btn-secondary flex-1">Edit Rule</button>
        <button @click="confirmDelete" class="btn-secondary text-red-600 flex-1">Delete Rule</button>
      </div>
    </div>

    <div v-else class="text-center py-12 text-wise-gray-500">
      Rule not found
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useRulesStore } from '@/stores/rules'

const route = useRoute()
const router = useRouter()
const rulesStore = useRulesStore()

const rule = computed(() => rulesStore.getRuleById(route.params.id))

const getTriggerText = (rule) => {
  if (rule.trigger === 'incoming_payment') return `Incoming payment in ${rule.triggerCurrency}`
  if (rule.trigger === 'balance_below') return `Balance below threshold in ${rule.triggerCurrency}`
  if (rule.trigger === 'balance_above') return `Balance above threshold in ${rule.triggerCurrency}`
  return 'Custom trigger'
}

const getActionText = (action) => {
  const actionData = action._custom?.value || action

  if (actionData.type === 'convert') {
    if (actionData.conversionType === 'percentage') {
      return `Convert ${actionData.percentage}% → ${actionData.toCurrency}`
    } else if (actionData.percentage) {
      return `Convert ${actionData.percentage}% → ${actionData.toCurrency}`
    } else {
      return `Convert ${actionData.amount || 'all'} → ${actionData.toCurrency}`
    }
  }
  if (actionData.type === 'save') {
    return `Move ${actionData.percentage}% → ${actionData.toJar}`
  }
  if (actionData.type === 'move') {
    return `Save ${actionData.percentage}% → jar "${actionData.to || actionData.toCurrency}"`
  }
  if (actionData.type === 'move_from_jar') {
    return `Move ${actionData.percentage}% from jar "${actionData.fromJar}" → account`
  }
  return 'Custom action'
}

const formatAmount = (amount, currency) => {
  const symbols = { EUR: '€', GBP: '£', USD: '$' }
  return `${symbols[currency] || ''}${amount}`
}

const editRule = () => {
  router.push(`/create-rule?edit=${route.params.id}`)
}

const confirmDelete = () => {
  if (confirm(`Are you sure you want to delete "${rule.value.name}"? This action cannot be undone.`)) {
    rulesStore.deleteRule(parseInt(route.params.id))
    router.push('/rules')
  }
}
</script>