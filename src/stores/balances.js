import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { useRulesStore } from './rules'

const BALANCES_STORAGE_KEY = 'wise-hackathon-balances'
const TRANSACTIONS_STORAGE_KEY = 'wise-hackathon-transactions'

// Load from localStorage or use defaults
const loadBalances = () => {
  const stored = localStorage.getItem(BALANCES_STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch (e) {
      console.error('Failed to parse stored balances:', e)
    }
  }
  return [
    {
      currency: 'EUR',
      amount: 180.00,
      flag: '🇪🇺',
      type: 'account'
    },
    {
      currency: 'GBP',
      amount: 1.46,
      flag: '🇬🇧',
      type: 'account'
    },
    {
      currency: 'USD',
      amount: 0.48,
      flag: '🇺🇸',
      type: 'account'
    }
  ]
}

const loadTransactions = () => {
  const stored = localStorage.getItem(TRANSACTIONS_STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch (e) {
      console.error('Failed to parse stored transactions:', e)
    }
  }
  return []
}

export const useBalancesStore = defineStore('balances', () => {
  const balances = ref(loadBalances())
  const transactions = ref(loadTransactions())

  // Watch for changes and persist to localStorage
  watch(balances, (newBalances) => {
    localStorage.setItem(BALANCES_STORAGE_KEY, JSON.stringify(newBalances))
  }, { deep: true })

  watch(transactions, (newTransactions) => {
    localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(newTransactions))
  }, { deep: true })

  const totalBalance = computed(() => {
    return balances.value.reduce((sum, b) => {
      // Convert to EUR for total (simplified)
      if (b.currency === 'EUR') return sum + b.amount
      if (b.currency === 'GBP') return sum + (b.amount * 1.18)
      if (b.currency === 'USD') return sum + (b.amount * 0.92)
      return sum
    }, 0)
  })

  // Exchange rates (simplified)
  const exchangeRates = {
    EUR: { EUR: 1, GBP: 0.85, USD: 1.09 },
    GBP: { EUR: 1.18, GBP: 1, USD: 1.27 },
    USD: { EUR: 0.92, GBP: 0.79, USD: 1 }
  }

  const convertCurrency = (amount, fromCurrency, toCurrency) => {
    if (fromCurrency === toCurrency) return amount
    return amount * exchangeRates[fromCurrency][toCurrency]
  }

  const executeRuleActions = (rule, triggerAmount, triggerCurrency) => {
    console.log(`Executing rule: ${rule.name}`)
    
    const balance = balances.value.find(b => b.currency === triggerCurrency && b.type === 'account')
    if (!balance) return

    const rulesStore = useRulesStore()
    const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
    const activityLogEntry = {
      date: currentDate,
      description: `Triggered on amount ${triggerAmount} ${triggerCurrency}`,
      triggerAmount: triggerAmount,
      triggerCurrency: triggerCurrency,
      actions: []
    }

    rule.actions.forEach(action => {
      // Get actual action data (handle Vue reactive wrapper)
      const actionData = action._custom?.value || action
      
      if (actionData.type === 'convert') {
        let amountToConvert = 0
        
        if (actionData.conversionType === 'percentage') {
          amountToConvert = (triggerAmount * actionData.percentage) / 100
        } else if (actionData.amount && actionData.amount !== 'all') {
          amountToConvert = Math.min(actionData.amount, balance.amount)
        } else {
          amountToConvert = balance.amount
        }

        if (amountToConvert > 0 && balance.amount >= amountToConvert) {
          // Deduct from source currency
          balance.amount -= amountToConvert
          
          // Convert and add to target currency
          const convertedAmount = convertCurrency(amountToConvert, triggerCurrency, actionData.toCurrency)
          const targetBalance = balances.value.find(b => b.currency === actionData.toCurrency)
          if (targetBalance) {
            targetBalance.amount += convertedAmount
          }

          // Add transaction record
          transactions.value.unshift({
            id: transactions.value.length + 1,
            name: `Auto-Convert: ${rule.name}`,
            type: 'converted',
            date: 'Just now',
            amount: amountToConvert,
            currency: triggerCurrency,
            convertedTo: actionData.toCurrency,
            convertedAmount: convertedAmount
          })

          // Add to activity log entry
          activityLogEntry.actions.push({
            type: 'convert',
            amount: amountToConvert,
            from: triggerCurrency,
            to: actionData.toCurrency,
            convertedAmount: convertedAmount,
            rate: (convertedAmount / amountToConvert).toFixed(4)
          })

          console.log(`Converted ${amountToConvert} ${triggerCurrency} → ${convertedAmount.toFixed(2)} ${actionData.toCurrency}`)
        }
      } else if (actionData.type === 'move') {
        const amountToMove = (triggerAmount * actionData.percentage) / 100
        
        if (amountToMove > 0 && balance.amount >= amountToMove) {
          balance.amount -= amountToMove
          
          // Find or create jar for this currency with the specified name
          let jar = balances.value.find(b => b.type === 'jar' && b.currency === triggerCurrency && b.name === actionData.to)
          if (!jar) {
            // Create new jar with custom name
            const newJar = {
              currency: triggerCurrency,
              amount: 0,
              type: 'jar',
              name: actionData.to || `${triggerCurrency} Savings Jar`,
              flag: balance.flag
            }
            balances.value.push(newJar)
            jar = newJar
            console.log(`Created new jar: ${newJar.name}`)
          }
          
          // Add amount to jar
          jar.amount += amountToMove
          
          transactions.value.unshift({
            id: transactions.value.length + 1,
            name: `Auto-Save: ${rule.name}`,
            type: 'saved',
            date: 'Just now',
            amount: amountToMove,
            currency: triggerCurrency,
            savedTo: actionData.to
          })

          // Add to activity log entry
          activityLogEntry.actions.push({
            type: 'move',
            amount: amountToMove,
            currency: triggerCurrency,
            to: actionData.to
          })

          console.log(`Moved ${amountToMove} ${triggerCurrency} to ${actionData.to}`)
        }
      } else if (actionData.type === 'move_from_jar') {
        // Find the jar
        const jar = balances.value.find(b => b.type === 'jar' && b.currency === triggerCurrency && b.name === actionData.fromJar)
        
        if (jar && jar.amount > 0) {
          const amountToMove = (jar.amount * actionData.percentage) / 100
          
          if (amountToMove > 0) {
            // Deduct from jar
            jar.amount -= amountToMove
            
            // Add to account balance
            balance.amount += amountToMove
            
            transactions.value.unshift({
              id: transactions.value.length + 1,
              name: `Auto-Move from Jar: ${rule.name}`,
              type: 'moved_from_jar',
              date: 'Just now',
              amount: amountToMove,
              currency: triggerCurrency,
              movedFrom: actionData.fromJar
            })

            // Add to activity log entry
            activityLogEntry.actions.push({
              type: 'move_from_jar',
              amount: amountToMove,
              currency: triggerCurrency,
              from: actionData.fromJar
            })

            console.log(`Moved ${amountToMove} ${triggerCurrency} from jar "${actionData.fromJar}" to account`)
          }
        }
      }
    })

    // Add activity log entry to the rule
    if (activityLogEntry.actions.length > 0) {
      const ruleToUpdate = rulesStore.rules.find(r => r.id === rule.id)
      if (ruleToUpdate) {
        if (!ruleToUpdate.activityLog) {
          ruleToUpdate.activityLog = []
        }
        ruleToUpdate.activityLog.unshift(activityLogEntry)
      }
    }
  }

  const checkAndExecuteRules = (amount, currency) => {
    const rulesStore = useRulesStore()
    console.log(rulesStore)
    console.log(amount, currency)
    
    // Find active rules for this currency
    const applicableRules = rulesStore.rules.filter(rule => {
      if (!rule.active) return false
      if (rule.triggerCurrency !== currency) return false
      
      // Check trigger type
      if (rule.trigger === 'incoming_payment') {
        // Check minimum amount if set
        if (rule.minAmount && amount < rule.minAmount) return false
        return true
      }
      
      const balance = balances.value.find(b => b.currency === currency)
      if (!balance) return false
      
      if (rule.trigger === 'balance_above') {
        return balance.amount > rule.threshold
      }
      
      if (rule.trigger === 'balance_below') {
        return balance.amount < rule.threshold
      }
      
      return false
    })

    // Execute applicable rules
    applicableRules.forEach(rule => {
      executeRuleActions(rule, amount, currency)
    })

    return applicableRules.length
  }

  const addTransaction = (amount, currency) => {
    // Generate random income source names
    const incomeNames = [
      'Salary Payment',
      'Freelance Income',
      'Investment Return',
      'Bonus Payment',
      'Refund',
      'Gift Money',
      'Side Project Income',
      'Consulting Fee'
    ]
    
    const randomName = incomeNames[Math.floor(Math.random() * incomeNames.length)]
    
    // Create new transaction
    const newTransaction = {
      id: transactions.value.length + 1,
      name: randomName,
      type: 'received',
      date: 'Just now',
      amount: amount,
      currency: currency
    }
    
    // Add to beginning of transactions array
    transactions.value.unshift(newTransaction)
    
    // Update the corresponding account balance (not jar)
    const balance = balances.value.find(b => b.currency === currency && b.type === 'account')
    if (balance) {
      balance.amount += amount
    }

    // Check and execute applicable rules
    const executedRulesCount = checkAndExecuteRules(amount, currency)
    if (executedRulesCount > 0) {
      console.log(`Executed ${executedRulesCount} rule(s) for ${amount} ${currency}`)
    }
  }

  const spendMoney = (amount, currency) => {
    // Generate random expense names
    const expenseNames = [
      'Grocery Shopping',
      'Restaurant',
      'Coffee Shop',
      'Online Shopping',
      'Gas Station',
      'Pharmacy',
      'Entertainment',
      'Subscription',
      'Utilities',
      'Transport',
      'Clothing Store',
      'Electronics'
    ]
    
    const randomName = expenseNames[Math.floor(Math.random() * expenseNames.length)]
    
    // Create new expense transaction
    const newTransaction = {
      id: transactions.value.length + 1,
      name: randomName,
      type: 'expense',
      date: 'Just now',
      amount: -amount,
      currency: currency
    }
    
    // Add to beginning of transactions array
    transactions.value.unshift(newTransaction)
    
    // Update the corresponding account balance (not jar)
    const balance = balances.value.find(b => b.currency === currency && b.type === 'account')
    if (balance) {
      balance.amount -= amount
    }

    // Check and execute applicable rules
    const executedRulesCount = checkAndExecuteRules(amount, currency)
    if (executedRulesCount > 0) {
      console.log(`Executed ${executedRulesCount} rule(s) for ${amount} ${currency}`)
    }
  }

  return {
    balances,
    transactions,
    totalBalance,
    addTransaction,
    spendMoney
  }
})