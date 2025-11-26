<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4">
        <!-- Backdrop -->
        <div 
          class="absolute inset-0 bg-black/50 backdrop-blur-sm"
          @click="closeModal"
        ></div>
        
        <!-- Modal -->
        <div class="relative bg-white rounded-wise shadow-2xl max-w-md w-full p-6 z-10">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-2xl font-bold">{{ title }}</h2>
            <button 
              @click="closeModal"
              class="text-wise-gray-500 hover:text-wise-gray-700 text-2xl leading-none"
            >
              ×
            </button>
          </div>

          <form @submit.prevent="handleSubmit">
            <!-- Amount Input -->
            <div class="mb-4">
              <label class="block text-sm font-semibold text-wise-gray-700 mb-2">
                Amount
              </label>
              <input 
                v-model.number="amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                required
                class="w-full px-4 py-3 border border-wise-gray-300 rounded-lg focus:outline-none focus:border-wise-green text-lg"
              />
            </div>

            <!-- Currency Select -->
            <div class="mb-6">
              <label class="block text-sm font-semibold text-wise-gray-700 mb-2">
                Currency
              </label>
              <select 
                v-model="selectedCurrency"
                required
                class="w-full px-4 py-3 border border-wise-gray-300 rounded-lg focus:outline-none focus:border-wise-green text-lg bg-white"
              >
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>

            <!-- Preview -->
            <div class="mb-6 p-4 bg-wise-gray-50 rounded-lg">
              <div class="text-sm text-wise-gray-600 mb-1">{{ previewText }}</div>
              <div class="text-2xl font-bold" :class="isSpending ? 'text-orange-600' : 'text-wise-green-dark'">
                {{ isSpending ? '-' : '+' }}{{ formatAmount(amount, selectedCurrency) }}
              </div>
            </div>

            <!-- Actions -->
            <div class="flex gap-3">
              <button 
                type="button"
                @click="closeModal"
                class="flex-1 btn-secondary"
              >
                Cancel
              </button>
              <button 
                type="submit"
                class="flex-1 btn-primary"
                :disabled="!amount || amount <= 0"
              >
                {{ buttonText }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch, computed } from 'vue'

const props = defineProps({
  isOpen: Boolean,
  mode: {
    type: String,
    default: 'add',
    validator: (value) => ['add', 'spend'].includes(value)
  }
})

const emit = defineEmits(['close', 'add-money'])

const amount = ref(null)
const selectedCurrency = ref('EUR')

const isSpending = computed(() => props.mode === 'spend')

const title = computed(() => isSpending.value ? 'Spend Money' : 'Add Money')
const previewText = computed(() => isSpending.value ? "You're spending:" : "You're adding:")
const buttonText = computed(() => isSpending.value ? 'Spend Money' : 'Add Money')

// Reset form when modal opens
watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    amount.value = null
    selectedCurrency.value = 'EUR'
  }
})

const closeModal = () => {
  emit('close')
}

const handleSubmit = () => {
  if (amount.value && amount.value > 0) {
    emit('add-money', {
      amount: amount.value,
      currency: selectedCurrency.value
    })
    closeModal()
  }
}

const formatAmount = (amt, currency) => {
  if (!amt) return '0.00'
  const symbols = { EUR: '€', GBP: '£', USD: '$' }
  return `${symbols[currency] || ''}${Number(amt).toFixed(2)}`
}
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .relative,
.modal-leave-active .relative {
  transition: transform 0.3s ease;
}

.modal-enter-from .relative,
.modal-leave-to .relative {
  transform: scale(0.95);
}
</style>
