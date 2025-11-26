<template>
  <div class="card hover:shadow-md transition-shadow cursor-pointer">
    <div v-if="type === 'jar'" class="flex items-center gap-3">
      <div class="relative w-12 h-12 flex-shrink-0">
        <div class="w-12 h-12 rounded-full bg-orange-200 flex items-center justify-center">
          <span class="text-2xl">💰</span>
        </div>
        <div class="absolute bottom-0 right-0 w-5 h-5 rounded-full overflow-hidden border-2 border-white">
          <img 
            :src="getFlagUrl(currency)" 
            :alt="currency"
            class="w-full h-full object-cover"
          />
        </div>
      </div>
      <div class="flex-1">
        <div class="text-sm font-semibold text-wise-gray-700">{{ name }}</div>
        <div class="text-xl font-bold">{{ formattedAmount }}</div>
      </div>
    </div>
    
    <div v-else>
      <div class="flex items-center gap-3 mb-4">
        <div class="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
          <img 
            :src="getFlagUrl(currency)" 
            :alt="currency"
            class="w-full h-full object-cover"
          />
        </div>
        <div class="text-lg font-semibold">{{ currency }}</div>
      </div>
      
      <div class="text-2xl font-bold">
        {{ formattedAmount }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  currency: String,
  amount: Number,
  accountNumber: String,
  flag: String,
  type: String,
  name: String
})

const formattedAmount = computed(() => {
  return props.amount.toFixed(2)
})

const getFlagUrl = (currency) => {
  const countryMap = {
    'EUR': 'EU',
    'GBP': 'GB',
    'USD': 'US'
  }
  const country = countryMap[currency] || currency
  return `https://flagcdn.com/w40/${country.toLowerCase()}.png`
}
</script>