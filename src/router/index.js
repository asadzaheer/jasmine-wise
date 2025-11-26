import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import ManageRules from '../views/ManageRules.vue'
import RuleDetails from '../views/RuleDetails.vue'
import CreateRule from '../views/CreateRule.vue'
import AutomationActivity from '../views/AutomationActivity.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home
    },
    {
      path: '/rules',
      name: 'manage-rules',
      component: ManageRules
    },
    {
      path: '/rule/:id',
      name: 'rule-details',
      component: RuleDetails
    },
    {
      path: '/create-rule',
      name: 'create-rule',
      component: CreateRule
    },
    {
      path: '/activity',
      name: 'activity',
      component: AutomationActivity
    }
  ]
})

export default router