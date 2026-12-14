import { defineStore } from 'pinia'
import { planAPI } from '@/utils/api.js'

export const usePlanStore = defineStore('plan', {
  state: () => ({
    currentPlan: null,
    planList: [],
    planStatus: 'planning', // 'planning' | 'traveling' | 'shared'
    loading: false
  }),
  getters: {
    hasPlan(state) {
      return !!state.currentPlan
    },
    planId(state) {
      return state.currentPlan?.planId || null
    },
    planningList(state) {
      return state.planList.filter(p => p.status === 'PLANNING')
    },
    traveledList(state) {
      return state.planList.filter(p => p.status === 'TRAVELED')
    },
    sharedList(state) {
      return state.planList.filter(p => p.status === 'SHARED')
    }
  },
  actions: {
    setCurrentPlan(plan) {
      this.currentPlan = plan
    },
    async generatePlan(preferences) {
      this.loading = true
      try {
        const plan = await planAPI.generatePlan(preferences)
        this.currentPlan = plan
        return plan
      } finally {
        this.loading = false
      }
    },
    async fetchPlanDetail(planId) {
      const plan = await planAPI.getPlanDetail(planId)
      this.currentPlan = plan
      return plan
    },
    async fetchPlanList(params = {}) {
      const result = await planAPI.listPlans(params)
      this.planList = result.records || result || []
      return this.planList
    },
    async savePlan(planId, data) {
      await planAPI.savePlan(planId, data)
    },
    async clonePlan(planId) {
      const newPlan = await planAPI.clonePlan(planId)
      this.planList.unshift(newPlan)
      return newPlan
    },
    async deletePlan(planId) {
      await planAPI.deletePlan(planId)
      this.planList = this.planList.filter(p => p.planId !== planId)
      if (this.currentPlan?.planId === planId) {
        this.currentPlan = null
      }
    },
    async regeneratePlan(planId, preferences) {
      this.loading = true
      try {
        const plan = await planAPI.regeneratePlan(planId, preferences)
        this.currentPlan = plan
        return plan
      } finally {
        this.loading = false
      }
    }
  }
})
