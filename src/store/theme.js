import { defineStore } from 'pinia'
import { themeAPI } from '@/utils/api.js'

export const useThemeStore = defineStore('theme', {
  state: () => ({
    mode: 'light', // 'light' | 'dark' | 'system'
    systemMode: 'light'
  }),
  getters: {
    currentMode(state) {
      return state.mode === 'system' ? state.systemMode : state.mode
    },
    isDark(state) {
      const m = state.mode === 'system' ? state.systemMode : state.mode
      return m === 'dark'
    }
  },
  actions: {
    init() {
      // 读取本地存储的主题
      const saved = uni.getStorageSync('tg_theme_mode')
      if (saved) {
        this.mode = saved
      } else {
        this.mode = 'system'
      }
      // 监听系统主题
      uni.onThemeChange?.(({ theme }) => {
        this.systemMode = theme
        this.applyTheme()
      })
      this.applyTheme()
      // 从后端同步
      this.syncFromServer()
    },
    setMode(mode) {
      this.mode = mode
      uni.setStorageSync('tg_theme_mode', mode)
      this.applyTheme()
      // 异步同步到后端（静默）
      themeAPI.saveThemePreference(mode).catch(() => {})
    },
    toggle() {
      const next = this.currentMode === 'dark' ? 'light' : 'dark'
      this.setMode(next)
    },
    applyTheme() {
      const cls = document?.documentElement?.classList
      if (!cls) return
      if (this.isDark) {
        cls.add('theme-dark')
        cls.remove('theme-light')
      } else {
        cls.add('theme-light')
        cls.remove('theme-dark')
      }
      // 同步设置 TabBar 样式
      const isDark = this.isDark
      uni.setTabBarStyle({
        color: isDark ? '#6B7280' : '#8E99A9',
        selectedColor: isDark ? '#E94560' : '#4A90D9',
        backgroundColor: isDark ? '#0F0F23' : '#FFFFFF',
        borderStyle: isDark ? 'black' : 'white'
      })
    },
    async syncFromServer() {
      // 未登录时不请求后端主题接口，使用本地偏好即可
      const token = uni.getStorageSync('travelchart_access_token')
      if (!token) return
      try {
        const data = await themeAPI.getThemePreference()
        if (data && data.themeMode) {
          this.mode = data.themeMode
          this.applyTheme()
        }
      } catch (e) {
        // 静默失败，使用本地设置
      }
    }
  }
})
