<template>
  <div class="max-w-2xl mx-auto px-4 py-6">
    <button @click="$router.back()" class="mb-4 text-wise-blue hover:underline">
      ← Back
    </button>

    <h1 class="text-3xl font-bold mb-6">Autopilot Summary</h1>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
      <div class="card">
        <div class="text-sm text-wise-gray-600 mb-1">Money Automated This Month</div>
        <div class="text-2xl font-bold">€740 + $310 + £120</div>
      </div>

      <div class="card">
        <div class="text-sm text-wise-gray-600 mb-1">Savings from Smart Conversions</div>
        <div class="text-2xl font-bold text-green-600">€28.40</div>
        <div class="text-xs text-wise-gray-500">compared to average month rate</div>
      </div>
    </div>

    <!-- Most Active Rules -->
    <div class="mb-6">
      <h2 class="text-xl font-semibold mb-3">Most Active Rules</h2>
      <div class="card space-y-2">
        <div class="flex justify-between">
          <span>• Auto-Split Salary</span>
          <span class="text-wise-gray-600">4 runs</span>
        </div>
        <div class="flex justify-between">
          <span>• USD Low-Balance Top-Up</span>
          <span class="text-wise-gray-600">2 runs</span>
        </div>
      </div>
    </div>

    <!-- Recent Activity -->
    <div>
      <h2 class="text-xl font-semibold mb-3">Recent Activity</h2>
      <div class="card space-y-4">
        <div class="pb-4 border-b border-wise-gray-200 last:border-b-0">
          <div class="font-medium mb-1">02 Feb — Auto-Split Salary</div>
          <div class="text-sm text-wise-gray-600">£2400 → EUR/USD/Savings</div>
        </div>
        <div class="pb-4 border-b border-wise-gray-200 last:border-b-0">
          <div class="font-medium mb-1">29 Jan — USD Top-Up Executed</div>
          <div class="text-sm text-wise-gray-600">€90 → $98</div>
        </div>
        <div class="pb-4 border-b border-wise-gray-200 last:border-b-0">
          <div class="font-medium mb-1">23 Jan — EUR Sweep</div>
          <div class="text-sm text-wise-gray-600">€430 excess → USD</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>