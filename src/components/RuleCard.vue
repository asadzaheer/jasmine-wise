<template>
  <div class="bg-white border border-wise-gray-200 rounded-wise p-4 mb-3">
    <div class="flex items-start justify-between mb-2">
      <div class="flex-1">
        <h3 class="font-semibold text-base mb-1">{{ rule.name }}</h3>
        <p class="text-sm text-wise-gray-600">{{ rule.description }}</p>
        <p class="text-xs text-wise-gray-500 mt-2">
          {{ rule.nextRun || `Threshold: ${rule.threshold}` }}
        </p>
        <p v-if="rule.estimatedFee" class="text-xs text-wise-gray-500">
          Estimated fee: €{{ rule.estimatedFee }}
        </p>
      </div>
      
      <button 
        @click.stop.prevent="toggleActive"
        class="ml-4 relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none"
        :class="rule.active ? 'bg-wise-green' : 'bg-wise-gray-300'"
      >
        <span 
          class="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
          :class="rule.active ? 'translate-x-6' : 'translate-x-1'"
        />
      </button>
    </div>
  </div>
</template>

<script setup>
import { useRulesStore } from '@/stores/rules'

const props = defineProps({
  rule: Object
})

const rulesStore = useRulesStore()

const toggleActive = () => {
  rulesStore.toggleRule(props.rule.id)
}
</script>