import { defineStore } from 'pinia'
import { authAPI, travelerAPI } from '@/utils/api.js'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: null,
    refreshToken: null,
    userInfo: null,
    isLoggedIn: false,
    travelers: [],
    preferences: {
      themes: [],
      activities: { eat: [], drink: [], play: [], enjoy: [] },
      pace: 'moderate',
      accommodation: { type: 'hotel', location: 'center' },
      budget: { amount: 5000, tier: 'comfort' }
    }
  }),
  getters: {
    userId(state) {
      return state.userInfo?.userId || null
    },
    phone(state) {
      return state.userInfo?.phone || ''
    }
  },
  actions: {
    // ===== 统一初始化（App.vue onLaunch 调用）=====
    async init() {
      const token = uni.getStorageSync('travelchart_access_token')
      const refreshToken = uni.getStorageSync('travelchart_refresh_token')
      const userInfo = uni.getStorageSync('travelchart_user_info')

      if (token) {
        this.token = token
        this.refreshToken = refreshToken
        this.isLoggedIn = true

        if (userInfo) {
          this.userInfo = userInfo
        }

        try {
          await this.fetchUserInfo()
          await this.fetchTravelers()
        } catch (e) {
          console.warn('恢复登录态时刷新用户信息失败', e)
        }
      }
    },

    // ===== 登录 =====
    async loginWithSms(phone, code) {
      const data = await authAPI.loginWithSms(phone, code)
      this._setAuthData(data)
      await this.fetchUserInfo()
      await this.fetchTravelers()
      return data
    },
    async loginWithPassword(phone, password) {
      const data = await authAPI.loginWithPassword(phone, password)
      this._setAuthData(data)
      await this.fetchUserInfo()
      await this.fetchTravelers()
      return data
    },
    async loginWithWechat(code) {
      const data = await authAPI.loginWithWechat(code)
      this._setAuthData(data)
      await this.fetchUserInfo()
      await this.fetchTravelers()
      return data
    },
    _setAuthData(data) {
      this.token = data.accessToken
      this.refreshToken = data.refreshToken
      this.isLoggedIn = true

      const userInfo = {
        userId: data.userId,
        phone: data.phone || '',
        nickname: data.nickname || '',
        avatar: data.avatar || ''
      }
      this.userInfo = userInfo

      uni.setStorageSync('travelchart_access_token', data.accessToken)
      uni.setStorageSync('travelchart_refresh_token', data.refreshToken)
      uni.setStorageSync('travelchart_token_expire', Date.now() + (data.expiresIn || 7200) * 1000)
      uni.setStorageSync('travelchart_user_info', userInfo)
    },
    async fetchUserInfo() {
      try {
        const info = await authAPI.getUserInfo()
        this.userInfo = info
        uni.setStorageSync('travelchart_user_info', info)
        if (info.preferences) {
          this.preferences = { ...this.preferences, ...info.preferences }
        }
      } catch (e) {
        throw e
      }
    },
    // ===== 登出 =====
    async logout() {
      try { await authAPI.logout() } catch (e) {}
      this._clearAuth()
    },
    _clearAuth() {
      this.token = null
      this.refreshToken = null
      this.userInfo = null
      this.isLoggedIn = false
      this.travelers = []
      uni.removeStorageSync('travelchart_access_token')
      uni.removeStorageSync('travelchart_refresh_token')
      uni.removeStorageSync('travelchart_token_expire')
      uni.removeStorageSync('travelchart_user_info')
    },
    // ===== 人员管理 =====
    async fetchTravelers() {
      try {
        const list = await travelerAPI.listTravelers()
        this.travelers = list || []
      } catch (e) {
        this.travelers = []
      }
    },
    async addTraveler(data) {
      const traveler = await travelerAPI.addTraveler(data)
      this.travelers.push(traveler)
      return traveler
    },
    async updateTraveler(id, data) {
      const updated = await travelerAPI.updateTraveler(id, data)
      const idx = this.travelers.findIndex(t => t.id === id)
      if (idx >= 0) this.travelers[idx] = updated
    },
    async removeTraveler(id) {
      await travelerAPI.removeTraveler(id)
      this.travelers = this.travelers.filter(t => t.id !== id)
    },
    // ===== 偏好 =====
    updateUserInfo(info) {
      this.userInfo = { ...this.userInfo, ...info }
      uni.setStorageSync('travelchart_user_info', this.userInfo)
    },
    updatePreferences(prefs) {
      this.preferences = { ...this.preferences, ...prefs }
    }
  }
})
