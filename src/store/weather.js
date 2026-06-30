import { defineStore } from 'pinia'
import { weatherApi } from '@/utils/api.js'

export const useWeatherStore = defineStore('weather', {
  state: () => ({
    climateSummary: null,
    dailyForecast: [],
    packingList: [],
    alerts: [],
    subscribed: false
  }),

  actions: {
    async fetchClimateSummary(destination, dateRange) {
      this.climateSummary = await weatherApi.getClimateSummary(destination, dateRange)
      return this.climateSummary
    },

    async fetchDailyForecast(location, dateRange) {
      this.dailyForecast = await weatherApi.getDailyForecast(location, dateRange)
      return this.dailyForecast
    },

    async fetchPackingList(location, dateRange) {
      this.packingList = await weatherApi.getPackingList(location, dateRange)
      return this.packingList
    },

    async subscribePush(planId) {
      await weatherApi.subscribePush(planId)
      this.subscribed = true
    },

    async fetchAlerts(location) {
      this.alerts = await weatherApi.getAlerts(location)
      return this.alerts
    }
  }
})
