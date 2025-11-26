<template>
  <div class="max-w-2xl mx-auto px-4 py-6">
    <button @click="$router.push('/rules')" class="mb-4 text-wise-blue hover:underline">
      ← Back
    </button>

    <h1 class="text-3xl font-bold mb-6">{{ editingRuleId ? 'Edit Automation Rule' : 'Create New Automation Rule' }}</h1>

    <!-- Progress Indicator -->
    <div class="mb-8 flex items-center justify-center gap-2">
      <div class="flex items-center">
        <button 
          @click="goToStep(1)"
          class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all"
          :class="step >= 1 ? 'bg-wise-green text-gray-900 hover:bg-wise-green-dark cursor-pointer' : 'bg-wise-gray-200 text-wise-gray-500 cursor-not-allowed'"
          :disabled="step < 1"
        >
          1
        </button>
        <div class="text-xs ml-2">Trigger</div>
      </div>
      <div class="w-8 h-0.5" :class="step >= 2 ? 'bg-wise-green' : 'bg-wise-gray-200'"></div>
      <div class="flex items-center">
        <button 
          @click="goToStep(2)"
          class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all"
          :class="step >= 2 ? 'bg-wise-green text-gray-900 hover:bg-wise-green-dark cursor-pointer' : 'bg-wise-gray-200 text-wise-gray-500 cursor-not-allowed'"
          :disabled="step < 2"
        >
          2
        </button>
        <div class="text-xs ml-2">Actions</div>
      </div>
      <div class="w-8 h-0.5" :class="step >= 3 ? 'bg-wise-green' : 'bg-wise-gray-200'"></div>
      <div class="flex items-center">
        <button 
          @click="goToStep(3)"
          class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all"
          :class="step >= 3 ? 'bg-wise-green text-gray-900 hover:bg-wise-green-dark cursor-pointer' : 'bg-wise-gray-200 text-wise-gray-500 cursor-not-allowed'"
          :disabled="step < 3"
        >
          3
        </button>
        <div class="text-xs ml-2">Review</div>
      </div>
    </div>

    <!-- Step 1: Choose Trigger -->
    <div v-if="step === 1" class="space-y-4">
      <h2 class="text-xl font-semibold mb-4">Configure Trigger</h2>
      
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-semibold text-wise-gray-700 mb-2">Trigger Type</label>
          <select v-model="selectedTrigger" class="w-full px-4 py-3 border border-wise-gray-300 rounded-lg focus:outline-none focus:border-wise-green">
            <option :value="null" disabled>Select trigger type</option>
            <option v-for="trigger in triggers" :key="trigger.value" :value="trigger.value">
              {{ trigger.label }}
            </option>
          </select>
          <p class="text-xs text-wise-gray-500 mt-1">{{ triggers.find(t => t.value === selectedTrigger)?.description }}</p>
        </div>

        <div v-if="selectedTrigger">
          <label class="block text-sm font-semibold text-wise-gray-700 mb-2">Currency</label>
          <select v-model="triggerCurrency" class="w-full px-4 py-3 border border-wise-gray-300 rounded-lg focus:outline-none focus:border-wise-green">
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
            <option value="USD">USD</option>
          </select>
          <p class="text-xs text-wise-gray-500 mt-1">The currency this rule will monitor</p>
        </div>

        <div v-if="selectedTrigger && (selectedTrigger === 'balance_above' || selectedTrigger === 'balance_below')">
          <label class="block text-sm font-semibold text-wise-gray-700 mb-2">Threshold Amount</label>
          <input 
            v-model.number="triggerThreshold" 
            type="number" 
            placeholder="100"
            class="w-full px-4 py-3 border border-wise-gray-300 rounded-lg focus:outline-none focus:border-wise-green"
          />
          <p class="text-xs text-wise-gray-500 mt-1">
            Trigger when balance {{ selectedTrigger === 'balance_above' ? 'exceeds' : 'drops below' }} this amount
          </p>
        </div>

        <div v-else-if="selectedTrigger">
          <label class="block text-sm font-semibold text-wise-gray-700 mb-2">Minimum Amount (Optional)</label>
          <input 
            v-model.number="triggerMinAmount" 
            type="number" 
            placeholder="0"
            class="w-full px-4 py-3 border border-wise-gray-300 rounded-lg focus:outline-none focus:border-wise-green"
          />
          <p class="text-xs text-wise-gray-500 mt-1">
            Only trigger if the transaction/balance amount is at least this value or leave blank to trigger on any amount
          </p>
        </div>
      </div>

      <button 
        v-if="selectedTrigger && triggerCurrency"
        @click="step = 2"
        class="btn-primary w-full mt-6"
      >
        Continue to Actions
      </button>
    </div>

    <!-- Step 2: Configure Actions -->
    <div v-if="step === 2" class="space-y-4">
      <div class="mb-4">
        <div class="text-sm text-wise-gray-600">Selected Trigger:</div>
        <div class="font-semibold">{{ selectedTriggerLabel }}</div>
      </div>

      <h2 class="text-xl font-semibold mb-4">Configure Actions</h2>
      
      <!-- Actions List -->
      <div v-if="ruleActions.length > 0" class="space-y-3 mb-4">
        <div v-for="(action, idx) in ruleActions" :key="idx" 
             class="card border-2 border-wise-gray-200 flex items-center justify-between">
          <div class="flex-1">
            <div class="font-semibold">{{ getActionLabel(action) }}</div>
            <div class="text-sm text-wise-gray-600">{{ getActionDescription(action) }}</div>
          </div>
          <button @click="removeAction(idx)" class="text-red-600 hover:text-red-700 ml-4">
            <span class="text-xl">×</span>
          </button>
        </div>
      </div>

      <!-- Add Action Button -->
      <button 
        @click="showActionSelector = true"
        class="w-full py-3 border-2 border-dashed border-wise-gray-300 rounded-wise text-wise-gray-600 hover:border-wise-green hover:text-wise-green-dark transition-colors font-semibold"
      >
        + Add Action
      </button>

      <!-- Action Selector Modal -->
      <div v-if="showActionSelector" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <div class="bg-white rounded-wise shadow-2xl max-w-md w-full p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-xl font-bold">Choose Action Type</h3>
            <button @click="showActionSelector = false" class="text-wise-gray-500 hover:text-wise-gray-700 text-2xl">×</button>
          </div>
          
          <div class="space-y-2">
            <button 
              v-for="action in actionTypes" 
              :key="action.value"
              @click="startConfigureAction(action.value)"
              class="w-full p-3 text-left border-2 border-wise-gray-200 rounded-lg hover:border-wise-green transition-colors"
            >
              <div class="font-semibold text-sm">{{ action.label }}</div>
              <div class="text-xs text-wise-gray-600">{{ action.description }}</div>
            </button>
          </div>
        </div>
      </div>

      <!-- Action Configuration Modal -->
      <div v-if="configuringAction" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
        <div class="bg-white rounded-wise shadow-2xl max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-xl font-bold">Configure {{ actionTypes.find(a => a.value === configuringAction)?.label }}</h3>
            <button @click="cancelConfigureAction" class="text-wise-gray-500 hover:text-wise-gray-700 text-2xl">×</button>
          </div>
          
          <!-- Convert Action Config -->
          <div v-if="configuringAction === 'convert'" class="space-y-4">
            <div>
              <label class="block text-sm font-semibold mb-2">To Currency</label>
              <select v-model="currentActionConfig.toCurrency" class="w-full px-4 py-3 border rounded-lg">
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
                <option value="USD">USD</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-semibold mb-2">Type</label>
              <div class="flex gap-2">
                <button @click="currentActionConfig.conversionType = 'percentage'"
                        class="flex-1 px-4 py-2 border-2 rounded-lg"
                        :class="currentActionConfig.conversionType === 'percentage' ? 'border-wise-green bg-wise-green/10' : 'border-gray-300'">
                  Percentage
                </button>
                <button @click="currentActionConfig.conversionType = 'fixed'"
                        class="flex-1 px-4 py-2 border-2 rounded-lg"
                        :class="currentActionConfig.conversionType === 'fixed' ? 'border-wise-green bg-wise-green/10' : 'border-gray-300'">
                  Fixed
                </button>
              </div>
            </div>
            
            <div v-if="currentActionConfig.conversionType === 'percentage'">
              <label class="block text-sm font-semibold mb-2">Percentage</label>
              <input v-model.number="currentActionConfig.percentage" type="number" min="1" max="100"
                     class="w-full px-4 py-3 border rounded-lg" placeholder="50">
            </div>
            
            <div v-else>
              <label class="block text-sm font-semibold mb-2">Amount</label>
              <input v-model.number="currentActionConfig.amount" type="number"
                     class="w-full px-4 py-3 border rounded-lg" placeholder="Leave blank for all">
            </div>
          </div>

          <!-- Move to Jar Action Config -->
          <div v-if="configuringAction === 'move'" class="space-y-4">
            <div>
              <label class="block text-sm font-semibold mb-2">Jar Name</label>
              <div v-if="availableJars.length > 0" class="space-y-2">
                <select v-model="currentActionConfig.to" class="w-full px-4 py-3 border rounded-lg">
                  <option value="">Select existing jar or enter new name below</option>
                  <option v-for="jar in availableJars" :key="jar.name" :value="jar.name">
                    {{ jar.name }} ({{ jar.amount.toFixed(2) }} {{ jar.currency }})
                  </option>
                </select>
                <input v-model="currentActionConfig.to" type="text"
                       class="w-full px-4 py-3 border rounded-lg" placeholder="Or enter new jar name">
              </div>
              <input v-else v-model="currentActionConfig.to" type="text"
                     class="w-full px-4 py-3 border rounded-lg" placeholder="Enter jar name">
              <p class="text-xs text-wise-gray-500 mt-1">Jar will be created if it doesn't exist</p>
            </div>
            
            <div>
              <label class="block text-sm font-semibold mb-2">Percentage</label>
              <input v-model.number="currentActionConfig.percentage" type="number" min="1" max="100"
                     class="w-full px-4 py-3 border rounded-lg" placeholder="20">
            </div>
          </div>

          <!-- Move from Jar Action Config -->
          <div v-if="configuringAction === 'move_from_jar'" class="space-y-4">
            <div>
              <label class="block text-sm font-semibold mb-2">From Jar</label>
              <select v-model="currentActionConfig.fromJar" class="w-full px-4 py-3 border rounded-lg">
                <option value="">Select jar</option>
                <option v-for="jar in availableJars" :key="jar.name" :value="jar.name">
                  {{ jar.name }} ({{ jar.amount.toFixed(2) }} {{ jar.currency }})
                </option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-semibold mb-2">Percentage</label>
              <input v-model.number="currentActionConfig.percentage" type="number" min="1" max="100"
                     class="w-full px-4 py-3 border rounded-lg" placeholder="100">
              <p class="text-xs text-wise-gray-500 mt-1">Percentage of jar balance to move to account</p>
            </div>
          </div>

          <!-- Save Action Config -->
          <div v-if="configuringAction === 'save'" class="space-y-4">
            <div>
              <label class="block text-sm font-semibold mb-2">Savings Jar Name</label>
              <input v-model="currentActionConfig.toJar" type="text"
                     class="w-full px-4 py-3 border rounded-lg" placeholder="Emergency Fund">
            </div>
            
            <div>
              <label class="block text-sm font-semibold mb-2">Percentage</label>
              <input v-model.number="currentActionConfig.percentage" type="number" min="1" max="100"
                     class="w-full px-4 py-3 border rounded-lg" placeholder="20">
            </div>
          </div>

          <button @click="addConfiguredAction" class="btn-primary w-full mt-6">
            Add Action
          </button>
        </div>
      </div>

      <!-- Continue Button -->
      <button 
        v-if="ruleActions.length > 0"
        @click="goToStep(3)"
        class="btn-primary w-full mt-6"
      >
        Continue to Review
      </button>
    </div>

    <!-- Step 3: Review & Create -->
    <div v-if="step === 3" class="space-y-6">
      <h2 class="text-xl font-semibold">Review Your Rule</h2>

      <div class="card">
        <h3 class="font-semibold mb-2">Rule Name</h3>
        <input 
          v-model="ruleName" 
          type="text"
          placeholder="Enter custom rule name (optional)"
          class="w-full px-4 py-3 border border-wise-gray-300 rounded-lg focus:outline-none focus:border-wise-green"
        />
      </div>

      <div class="card">
        <h3 class="font-semibold mb-2">Trigger</h3>
        <p class="text-sm text-wise-gray-600">{{ selectedTriggerLabel }}</p>
      </div>

      <div class="card">
        <h3 class="font-semibold mb-3">Actions ({{ ruleActions.length }})</h3>
        <div class="space-y-2">
          <div v-for="(action, idx) in ruleActions" :key="idx" class="text-sm">
            {{ idx + 1 }}. {{ getActionDescription(action) }}
          </div>
        </div>
      </div>

      <div class="flex gap-3">
        <button @click="step = 2" class="btn-secondary flex-1">
          Back to Edit
        </button>
        <button @click="saveRule" class="btn-primary flex-1">
          {{ editingRuleId ? 'Update Rule' : 'Create Rule' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useRulesStore } from '@/stores/rules'
import { useBalancesStore } from '@/stores/balances'

const router = useRouter()
const route = useRoute()
const rulesStore = useRulesStore()
const balancesStore = useBalancesStore()

const step = ref(1)
const editingRuleId = ref(null)
const ruleName = ref('')
const selectedTrigger = ref(null)
const triggerCurrency = ref('GBP')
const triggerThreshold = ref(null)
const triggerMinAmount = ref(null)
const ruleActions = ref([])
const showActionSelector = ref(false)
const configuringAction = ref(null)
const currentActionConfig = ref({})

const triggers = [
  { value: 'incoming_payment', label: 'Incoming payment', description: 'Trigger when you receive money' },
  { value: 'balance_above', label: 'Balance above threshold', description: 'Trigger when balance exceeds amount' },
  { value: 'balance_below', label: 'Balance below threshold', description: 'Trigger when balance drops below amount' },
  // { value: 'scheduled', label: 'Scheduled', description: 'Trigger at regular intervals' }
]

const actionTypes = [
  { value: 'convert', label: 'Convert currency', description: 'Exchange to another currency' },
  { value: 'move', label: 'Save to jar', description: 'Save to a specific jar' },
  { value: 'move_from_jar', label: 'Move from jar', description: 'Move money from jar to account' }
]

const selectedTriggerLabel = computed(() => {
  const trigger = triggers.find(t => t.value === selectedTrigger.value)
  if (!trigger) return ''
  let label = `${trigger.label} (${triggerCurrency.value})`
  if (triggerThreshold.value && (selectedTrigger.value === 'balance_above' || selectedTrigger.value === 'balance_below')) {
    label += ` - ${triggerThreshold.value}`
  }
  if (triggerMinAmount.value) {
    label += ` (min: ${triggerMinAmount.value})`
  }
  return label
})

const defaultRuleName = computed(() => {
  return `${ruleActions.value.length} actions on ${selectedTriggerLabel.value}`
})

const availableJars = computed(() => {
  return balancesStore.balances.filter(b => b.type === 'jar' && b.currency === triggerCurrency.value)
})

const goToStep = (targetStep) => {
  step.value = targetStep
  
  // Set default rule name when entering step 3 (review)
  if (targetStep === 3 && !ruleName.value) {
    ruleName.value = defaultRuleName.value
  }
}

const startConfigureAction = (actionType) => {
  showActionSelector.value = false
  configuringAction.value = actionType
  currentActionConfig.value = {
    type: actionType,
    conversionType: 'percentage',
    percentage: actionType === 'move_from_jar' ? 100 : 50,
    toCurrency: 'EUR',
    to: '',
    toJar: '',
    fromJar: '',
    amount: null
  }
}

const cancelConfigureAction = () => {
  configuringAction.value = null
  currentActionConfig.value = {}
}

const addConfiguredAction = () => {
  ruleActions.value.push({ ...currentActionConfig.value })
  configuringAction.value = null
  currentActionConfig.value = {}
}

const removeAction = (idx) => {
  ruleActions.value.splice(idx, 1)
}

const getActionLabel = (action) => {
  if (action.type === 'convert') return 'Convert Currency'
  if (action.type === 'move') return 'Save to Jar'
  if (action.type === 'move_from_jar') return 'Move from Jar'
  if (action.type === 'save') return 'Save to Jar'
  return 'Action'
}

const getActionDescription = (action) => {
  if (action.type === 'convert') {
    if (action.conversionType === 'percentage') {
      return `Convert ${action.percentage}% to ${action.toCurrency}`
    }
    return `Convert ${action.amount || 'all'} to ${action.toCurrency}`
  }
  if (action.type === 'move') {
    return `Save ${action.percentage}% to jar "${action.to}"`
  }
  if (action.type === 'move_from_jar') {
    return `Move ${action.percentage}% from jar "${action.fromJar}" to account`
  }
  if (action.type === 'save') {
    return `Save ${action.percentage}% to ${action.toJar}`
  }
  return ''
}

const saveRule = () => {
  const ruleData = {
    name: ruleName.value || defaultRuleName.value,
    description: `${ruleActions.value.length} actions on ${selectedTriggerLabel.value}`,
    trigger: selectedTrigger.value,
    triggerCurrency: triggerCurrency.value,
    threshold: triggerThreshold.value,
    minAmount: triggerMinAmount.value,
    nextRun: 'At next trigger',
    actions: ruleActions.value
  }
  
  if (editingRuleId.value) {
    rulesStore.updateRule(editingRuleId.value, ruleData)
  } else {
    rulesStore.addRule(ruleData)
  }
  
  router.push('/rules')
}

onMounted(() => {
  // Check if editing existing rule
  if (route.query.edit) {
    const ruleId = parseInt(route.query.edit)
    const existingRule = rulesStore.getRuleById(ruleId)
    
    if (existingRule) {
      editingRuleId.value = ruleId
      ruleName.value = existingRule.name
      selectedTrigger.value = existingRule.trigger
      triggerCurrency.value = existingRule.triggerCurrency
      triggerThreshold.value = existingRule.threshold
      triggerMinAmount.value = existingRule.minAmount
      
      // Handle Vue reactive wrapper for actions
      ruleActions.value = existingRule.actions.map(action => {
        const actionData = action._custom?.value || action
        return { ...actionData }
      })
    }
  }
})
</script>
