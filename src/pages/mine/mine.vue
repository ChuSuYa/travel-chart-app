<template>
  <view class="mine-page" :class="themeClass">
    <!-- 自定义导航栏 -->
    <view class="nav-bar">
      <view class="nav-left"></view>
      <text class="nav-title">{{ isDemo ? '试用设置' : '我的' }}</text>
      <view class="nav-right">
        <text v-if="!isDemo" class="nav-icon" @click="toSettings">&#9881;</text>
      </view>
    </view>

    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false">
      <!-- 用户头像卡片 -->
      <view class="user-card card-glass" v-if="isDemo">
        <view class="user-info">
          <text class="user-name">本地试用</text>
          <text class="user-sub">不需要账号或手机号。行程只保存在当前浏览器，不会同步。</text>
        </view>
      </view>
      <view class="user-card card-glass" v-else>
        <view class="user-avatar" v-if="isLoggedIn">
          <text class="avatar-text">{{ userInitial }}</text>
        </view>
        <view class="user-avatar" v-else @click="toLogin">
          <text class="avatar-text">?</text>
        </view>
        <view class="user-info">
          <text class="user-name" v-if="isLoggedIn">{{ phone }}</text>
          <text class="user-name" v-else>点击登录</text>
          <text class="user-sub" v-if="isLoggedIn && inspiration > 0">灵感值 {{ inspiration }}</text>
          <text class="user-sub" v-else>登录同步您的行程数据</text>
        </view>
      </view>

      <!-- 统计数据 -->
      <view class="stats-row" v-if="!isDemo && isLoggedIn">
        <view class="stat-item" @click="toTrips('planning')">
          <text class="stat-num">{{ tripCounts.planning }}</text>
          <text class="stat-label">规划中</text>
        </view>
        <view class="stat-item" @click="toTrips('traveled')">
          <text class="stat-num">{{ tripCounts.traveled }}</text>
          <text class="stat-label">已出行</text>
        </view>
        <view class="stat-item">
          <text class="stat-num">{{ tripCounts.shared }}</text>
          <text class="stat-label">已分享</text>
        </view>
      </view>

      <!-- 主题切换 -->
      <view class="section card">
        <text class="section-title">主题设置</text>
        <view class="theme-toggle">
          <view 
            class="theme-option" 
            :class="{ active: themeMode === 'light' }"
            @click="setTheme('light')"
          >
            <text class="theme-icon">&#9728;</text>
            <text class="theme-label">日间</text>
          </view>
          <view 
            class="theme-option" 
            :class="{ active: themeMode === 'system' }"
            @click="setTheme('system')"
          >
            <text class="theme-icon">&#9881;</text>
            <text class="theme-label">跟随系统</text>
          </view>
          <view 
            class="theme-option" 
            :class="{ active: themeMode === 'dark' }"
            @click="setTheme('dark')"
          >
            <text class="theme-icon">&#9790;</text>
            <text class="theme-label">夜间</text>
          </view>
        </view>
      </view>

      <!-- 功能菜单 -->
      <view class="section card">
        <text class="section-title">功能</text>
        <view class="menu-list">
          <view class="menu-item" @click="toTrips('planning')">
            <text class="menu-icon">&#128218;</text>
            <text class="menu-text">我的行程库</text>
            <text class="menu-arrow">&#8250;</text>
          </view>
          <view v-if="!isDemo" class="menu-item" @click="manageTravelers">
            <text class="menu-icon">&#128101;</text>
            <text class="menu-text">出行人管理</text>
            <text class="menu-arrow">&#8250;</text>
          </view>
        </view>
      </view>

      <!-- 设置菜单 -->
      <view class="section card" v-if="!isDemo">
        <text class="section-title">设置</text>
        <view class="menu-list">
          <view class="menu-item" @click="toProfileEdit">
            <text class="menu-icon">&#128100;</text>
            <text class="menu-text">个人资料</text>
            <text class="menu-arrow">&#8250;</text>
          </view>
          <view class="menu-item" @click="showLanguagePicker">
            <text class="menu-icon">&#127760;</text>
            <text class="menu-text">语言切换</text>
            <text class="menu-value">{{ currentLanguageLabel }}</text>
            <text class="menu-arrow">&#8250;</text>
          </view>
          <view class="menu-item">
            <text class="menu-icon">&#128274;</text>
            <text class="menu-text">隐私设置</text>
            <text class="menu-arrow">&#8250;</text>
          </view>
        </view>
      </view>

      <!-- 登出按钮 -->
      <view class="section" v-if="!isDemo && isLoggedIn">
        <button class="logout-btn" @click="handleLogout">退出登录</button>
      </view>

      <view style="height: 60rpx;"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/store/user.js'
import { useThemeStore } from '@/store/theme.js'
import { isDemo, planAPI, discoverAPI, userAPI } from '@/utils/api.js'

const userStore = useUserStore()
const themeStore = useThemeStore()
const { locale, t } = useI18n()

const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')
const themeMode = computed(() => themeStore.mode)
const isLoggedIn = computed(() => userStore.isLoggedIn)
const phone = computed(() => {
  const p = userStore.userInfo?.phone || ''
  if (p && p.length >= 11) {
    return p.substring(0, 3) + '****' + p.substring(7)
  }
  return p || '未登录'
})
const userInitial = computed(() => phone.value ? phone.value.charAt(phone.value.length - 1) : '?')

const inspiration = ref(0)
const tripCounts = ref({ planning: 0, traveled: 0, shared: 0 })
const currentLanguage = ref('zh-CN')
const currentLanguageLabel = computed(() => currentLanguage.value === 'zh-CN' ? '中文' : 'English')

onMounted(async () => {
  if (!isDemo && isLoggedIn.value) {
    try {
      const list = await planAPI.listPlans()
      const plans = list.records || list || []
      tripCounts.value.planning = plans.filter(p => p.status === 'PLANNING').length
      tripCounts.value.traveled = plans.filter(p => p.status === 'TRAVELED').length
      tripCounts.value.shared = plans.filter(p => p.status === 'SHARED').length
      const insp = await discoverAPI.getInspiration()
      inspiration.value = insp?.value || 0
    } catch (e) {}
  }
})

function setTheme(mode) {
  themeStore.setMode(mode)
}
function toLogin() {
  uni.navigateTo({ url: '/pages/login/login' })
}
function toTrips(status) {
  uni.switchTab({ url: '/pages/trips/trips' })
}
function manageTravelers() {
  uni.navigateTo({ url: '/pages/mine/traveler-list' })
}
function toSettings() {
  uni.showToast({ title: '设置页开发中', icon: 'none' })
}
function toProfileEdit() {
  uni.navigateTo({ url: '/pages/mine/profile-edit' })
}
async function handleLogout() {
  await userStore.logout()
  uni.showToast({ title: '已退出', icon: 'success' })
  uni.switchTab({ url: '/pages/index/index' })
}
function showLanguagePicker() {
  uni.showActionSheet({
    itemList: ['中文', 'English'],
    success: async (res) => {
      const lang = res.tapIndex === 0 ? 'zh-CN' : 'en-US'
      if (lang === currentLanguage.value) return
      try {
        if (isLoggedIn.value) {
          await userAPI.updateLanguage(lang)
        }
        currentLanguage.value = lang
        locale.value = lang
        uni.setStorageSync('app_language', lang)
        uni.showToast({ title: t('mine.switchedZh'), icon: 'success' })
      } catch (e) {
        uni.showToast({ title: '切换失败', icon: 'none' })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.mine-page {
  min-height: 100vh;
  background: var(--bg-page);
  transition: all 0.3s ease;
}
.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 32rpx;
  padding-top: calc(var(--status-bar-height, 44px) + 12rpx);
  background: var(--bg-glass-heavy);
  backdrop-filter: var(--blur-lg);
  -webkit-backdrop-filter: var(--blur-lg);
  position: sticky;
  top: 0;
  z-index: 100;
  .nav-title { font-size: 32rpx; font-weight: 700; color: var(--text-primary); }
  .nav-icon { font-size: 36rpx; color: var(--text-primary); padding: 8rpx; }
  .nav-left { width: 60rpx; }
  .nav-right { width: 60rpx; text-align: right; }
}
.page-scroll { height: calc(100vh - 88px - env(safe-area-inset-top)); }

.user-card {
  display: flex;
  align-items: center;
  margin: 24rpx;
  padding: 32rpx 24rpx;
  border-radius: 24rpx;
  .user-avatar {
    width: 96rpx; height: 96rpx;
    border-radius: 50%;
    background: var(--btn-gradient);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 24rpx;
    .avatar-text {
      font-size: 36rpx;
      font-weight: 700;
      color: #fff;
    }
  }
  .user-info {
    flex: 1;
    .user-name { font-size: 32rpx; font-weight: 600; color: var(--text-primary); display: block; }
    .user-sub { font-size: 24rpx; color: var(--text-tertiary); margin-top: 4rpx; display: block; }
  }
}

.stats-row {
  display: flex;
  margin: 0 24rpx 24rpx;
  gap: 12rpx;
  .stat-item {
    flex: 1;
    text-align: center;
    background: var(--bg-card);
    border-radius: 16rpx;
    padding: 24rpx 12rpx;
    backdrop-filter: var(--blur-md);
    -webkit-backdrop-filter: var(--blur-md);
    border: 1px solid var(--border-light);
    .stat-num { font-size: 40rpx; font-weight: 700; color: var(--color-primary); display: block; }
    .stat-label { font-size: 22rpx; color: var(--text-tertiary); margin-top: 4rpx; }
  }
}

.section {
  margin: 0 24rpx 20rpx;
  .section-title {
    font-size: 28rpx;
    font-weight: 600;
    color: var(--text-primary);
    display: block;
    margin-bottom: 16rpx;
  }
}

.theme-toggle {
  display: flex;
  gap: 12rpx;
  .theme-option {
    flex: 1;
    text-align: center;
    padding: 20rpx 12rpx;
    border-radius: 16rpx;
    background: var(--bg-input);
    border: 2rpx solid transparent;
    transition: all 0.3s ease;
    .theme-icon { font-size: 36rpx; display: block; }
    .theme-label { font-size: 22rpx; color: var(--text-secondary); margin-top: 4rpx; display: block; }
  }
  .theme-option.active {
    border-color: var(--color-primary);
    background: var(--bg-glass-heavy);
    .theme-label { color: var(--color-primary); font-weight: 600; }
  }
}

.menu-list {
  .menu-item {
    display: flex;
    align-items: center;
    padding: 20rpx 0;
    border-bottom: 1px solid var(--divider);
    &:last-child { border-bottom: none; }
    .menu-icon { font-size: 32rpx; margin-right: 16rpx; }
    .menu-text { flex: 1; font-size: 28rpx; color: var(--text-primary); }
    .menu-value { font-size: 24rpx; color: var(--text-tertiary); margin-right: 8rpx; }
    .menu-arrow { font-size: 28rpx; color: var(--text-tertiary); }
  }
}

.logout-btn {
  width: 100%;
  background: var(--bg-card);
  color: var(--color-danger);
  border: 2rpx solid var(--color-danger);
  border-radius: 50rpx;
  padding: 24rpx;
  font-size: 28rpx;
}
</style>
