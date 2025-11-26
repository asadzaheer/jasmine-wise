<template>
  <div class="max-w-4xl mx-auto px-4 py-6">
    <button @click="$router.push('/')" class="mb-4 text-wise-blue hover:underline">
      ← Back
    </button>

    <div class="mb-6">
      <h1 class="text-3xl font-bold mb-2">Cross-Border Autopilot</h1>
      <p class="text-wise-gray-600">
        Automate your multi-currency money flows
      </p>
    </div>

    <!-- Active Rules Section -->
    <div class="mb-6">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-xl font-semibold">Active Rules ({{ activeRulesCount }})</h3>
        <router-link to="/activity" class="text-sm text-wise-blue hover:underline">
          View Activity
        </router-link>
      </div>
      
      <div class="space-y-3">
        <router-link 
          v-for="rule in rules" 
          :key="rule.id"
          :to="`/rule/${rule.id}`"
          class="block"
        >
          <RuleCard :rule="rule" />
        </router-link>
      </div>
    </div>

    <!-- Create New Rule Button -->
    <router-link to="/create-rule">
      <button class="w-full py-3 border-2 border-dashed border-wise-gray-300 rounded-wise text-wise-gray-600 hover:border-wise-green hover:text-wise-green-dark transition-colors font-semibold">
        + Create New Rule
      </button>
    </router-link>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRulesStore } from '@/stores/rules'
import RuleCard from '@/components/RuleCard.vue'

const rulesStore = useRulesStore()

const rules = computed(() => rulesStore.rules)
const activeRulesCount = computed(() => rules.value.filter(r => r.active).length)
</script>