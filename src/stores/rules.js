import { defineStore } from "pinia";
import { ref, watch } from "vue";

const RULES_STORAGE_KEY = 'wise-hackathon-rules'

// Load from localStorage or use defaults
const loadRules = () => {
  const stored = localStorage.getItem(RULES_STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored)
    } catch (e) {
      console.error('Failed to parse stored rules:', e)
    }
  }
  return [
    // {
    //   id: 1,
    //   name: 'Auto-Split Salary',
    //   description: 'Incoming GBP → 50% EUR / 30% USD / 20% Savings',
    //   trigger: 'incoming_payment',
    //   triggerCurrency: 'GBP',
    //   active: true,
    //   nextRun: 'At next incoming payment',
    //   actions: [
    //     { type: 'convert', percentage: 50, toCurrency: 'EUR' },
    //     { type: 'convert', percentage: 30, toCurrency: 'USD' },
    //     { type: 'save', percentage: 20, toJar: 'EUR Savings Jar' }
    //   ],
    //   activityLog: [
    //     {
    //       date: '02 Feb',
    //       description: 'Split executed',
    //       amount: 2400,
    //       currency: 'GBP',
    //       conversions: [
    //         { amount: 1200, from: 'GBP', to: 'EUR', rate: 1.1183 },
    //         { amount: 720, from: 'GBP', to: 'USD', rate: 1.2689 }
    //       ]
    //     }
    //   ]
    // },
    // {
    //   id: 2,
    //   name: 'USD Low-Balance Top-Up',
    //   description: 'If USD < $100 → Convert from EUR',
    //   trigger: 'balance_below',
    //   triggerCurrency: 'USD',
    //   threshold: 100,
    //   active: true,
    //   estimatedFee: 0.45,
    //   feeCurrency: 'EUR',
    //   actions: [
    //     { type: 'convert', fromCurrency: 'EUR', toCurrency: 'USD', amount: 'auto' }
    //   ],
    //   activityLog: [
    //     {
    //       date: '29 Jan',
    //       description: 'USD Top-Up Executed',
    //       conversion: { amount: 90, from: 'EUR', to: 'USD', result: 98 }
    //     }
    //   ]
    // },
    // {
    //   id: 3,
    //   name: 'Excess EUR Sweep',
    //   description: 'If EUR > €2000 → Move excess to USD',
    //   trigger: 'balance_above',
    //   triggerCurrency: 'EUR',
    //   threshold: 2000,
    //   active: false,
    //   actions: [
    //     { type: 'convert', fromCurrency: 'EUR', toCurrency: 'USD', amount: 'excess' }
    //   ],
    //   activityLog: [
    //     {
    //       date: '23 Jan',
    //       description: 'EUR Sweep',
    //       conversion: { amount: 430, from: 'EUR', to: 'USD' }
    //     }
    //   ]
    // }
    // {
    //   id: 1,
    //   name: "Custom Multi-Action Rule",
    //   description: "3 actions on Incoming payment (EUR) (min: 100)",
    //   trigger: "incoming_payment",
    //   triggerCurrency: "EUR",
    //   threshold: null,
    //   minAmount: 100,
    //   nextRun: "At next trigger",
    //   actions: [
    //     {
    //       _custom: {
    //         type: "reactive",
    //         stateTypeName: "Reactive",
    //         value: {
    //           type: "convert",
    //           conversionType: "percentage",
    //           percentage: 50,
    //           toCurrency: "GBP",
    //           to: "",
    //           toJar: "",
    //           amount: null,
    //         },
    //       },
    //     },
    //     {
    //       _custom: {
    //         type: "reactive",
    //         stateTypeName: "Reactive",
    //         value: {
    //           type: "convert",
    //           conversionType: "percentage",
    //           percentage: 10,
    //           toCurrency: "USD",
    //           to: "",
    //           toJar: "",
    //           amount: null,
    //         },
    //       },
    //     },
    //     {
    //       _custom: {
    //         type: "reactive",
    //         stateTypeName: "Reactive",
    //         value: {
    //           type: "move",
    //           conversionType: "percentage",
    //           percentage: 10,
    //           toCurrency: "EUR",
    //           to: "Savings",
    //           toJar: "",
    //           amount: null,
    //         },
    //       },
    //     },
    //   ],
    //   active: true,
    //   activityLog: [],
    // },
  ]
}

export const useRulesStore = defineStore("rules", () => {
  const rules = ref(loadRules())

  // Watch for changes and persist to localStorage
  watch(rules, (newRules) => {
    localStorage.setItem(RULES_STORAGE_KEY, JSON.stringify(newRules))
  }, { deep: true })

  const toggleRule = (ruleId) => {
    const rule = rules.value.find((r) => r.id === ruleId);
    if (rule) {
      rule.active = !rule.active;
    }
  };

  const getRuleById = (id) => {
    return rules.value.find((r) => r.id === parseInt(id));
  };

  const addRule = (rule) => {
    const newRule = {
      id: rules.value.length + 1,
      ...rule,
      active: true,
      activityLog: [],
    };
    rules.value.push(newRule);
  };

  const updateRule = (ruleId, updatedData) => {
    const index = rules.value.findIndex((r) => r.id === ruleId);
    if (index !== -1) {
      rules.value[index] = {
        ...rules.value[index],
        ...updatedData,
      };
    }
  };

  const deleteRule = (ruleId) => {
    const index = rules.value.findIndex((r) => r.id === ruleId);
    if (index !== -1) {
      rules.value.splice(index, 1);
    }
  };

  return {
    rules,
    toggleRule,
    getRuleById,
    addRule,
    updateRule,
    deleteRule,
  };
});
