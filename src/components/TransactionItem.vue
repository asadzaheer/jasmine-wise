<template>
  <div class="flex items-center gap-4 py-4 border-b border-wise-gray-200 last:border-b-0">
    <div class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
         :class="getIconBgClass()">
      <span class="text-lg">{{ getIcon() }}</span>
    </div>
    
    <div class="flex-1 min-w-0">
      <div class="font-medium text-sm truncate">{{ transaction.name }}</div>
      <div class="text-xs text-wise-gray-500">
        {{ transaction.date }}
        <span v-if="transaction.convertedTo" class="ml-1">
          → {{ transaction.convertedAmount?.toFixed(2) }} {{ transaction.convertedTo }}
        </span>
        <span v-if="transaction.savedTo" class="ml-1">
          → {{ transaction.savedTo }}
        </span>
        <span v-if="transaction.movedFrom" class="ml-1">
          from {{ transaction.movedFrom }}
        </span>
      </div>
    </div>
    
    <div class="text-right font-semibold">
      <span :class="getAmountClass()">
        {{ getAmountPrefix() }}{{ Math.abs(transaction.amount).toFixed(2) }} {{ transaction.currency }}
      </span>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  transaction: Object
})

const getIcon = () => {
  if (props.transaction.type === 'converted') return '🔄'
  if (props.transaction.type === 'saved') return '💰'
  if (props.transaction.type === 'moved_from_jar') return '📤'
  if (props.transaction.type === 'expense') return '💳'
  if (props.transaction.type === 'sent') return '↑'
  return '↓'
}

const getIconBgClass = () => {
  if (props.transaction.type === 'converted') return 'bg-blue-100'
  if (props.transaction.type === 'saved') return 'bg-green-100'
  if (props.transaction.type === 'moved_from_jar') return 'bg-purple-100'
  if (props.transaction.type === 'expense') return 'bg-red-100'
  return 'bg-wise-gray-100'
}

const getAmountClass = () => {
  if (props.transaction.type === 'received' || props.transaction.type === 'moved_from_jar') return 'text-green-600'
  if (props.transaction.type === 'converted' || props.transaction.type === 'saved' || props.transaction.type === 'expense') return 'text-orange-600'
  return 'text-gray-900'
}

const getAmountPrefix = () => {
  if (props.transaction.type === 'received' || props.transaction.type === 'moved_from_jar') return '+'
  if (props.transaction.type === 'converted' || props.transaction.type === 'saved' || props.transaction.type === 'expense') return '-'
  return ''
}
</script>