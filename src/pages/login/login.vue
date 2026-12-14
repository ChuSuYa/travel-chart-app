<template>
  <view class="login-page" :class="themeClass">
    <view v-if="isDemo" class="trial-login-note card-glass">
      <text class="trial-login-title">试用版无需登录</text>
      <text>这个版本不接收手机号、验证码或密码。请直接返回首页试用。</text>
      <button class="trial-login-back" @click="backToTrial">返回试用首页</button>
    </view>
    <template v-else>
    <!-- 装饰背景 -->
    <view class="bg-decoration">
      <view class="circle circle-1"></view>
      <view class="circle circle-2"></view>
      <view class="circle circle-3"></view>
    </view>

    <!-- Logo 区域 -->
    <view class="logo-section">
      <image class="logo-image" src="/static/logo.png" mode="aspectFit" />
      <text class="app-name">途划 TravelChart</text>
      <text class="app-slogan">智能旅行规划 · 让每一程都从容</text>
    </view>

    <!-- 登录表单 -->
    <view class="form-card card-glass">
      <!-- 切换Tab -->
      <view class="login-tabs">
        <view 
          class="tab-item" 
          :class="{ active: loginMode === 'sms' }"
          @click="loginMode = 'sms'"
        >验证码登录</view>
        <view 
          class="tab-item" 
          :class="{ active: loginMode === 'password' }"
          @click="loginMode = 'password'"
        >密码登录</view>
      </view>

      <!-- 手机号输入 -->
      <view class="input-group">
        <view class="input-label">手机号</view>
        <input 
          class="input-field" 
          v-model="phone" 
          type="number" 
          maxlength="11" 
          placeholder="请输入手机号"
          placeholder-style="color: var(--text-tertiary)"
        />
      </view>

      <!-- 验证码登录 -->
      <view v-if="loginMode === 'sms'" class="input-group">
        <view class="input-label">验证码</view>
        <view class="sms-row">
          <input 
            class="input-field sms-input" 
            v-model="smsCode" 
            type="number" 
            maxlength="6" 
            placeholder="6位验证码"
            placeholder-style="color: var(--text-tertiary)"
          />
          <view class="sms-btn" :class="{ disabled: countdown > 0 }" @click="sendSms">
            {{ countdown > 0 ? `${countdown}s后重发` : '获取验证码' }}
          </view>
        </view>
      </view>

      <!-- 密码登录 -->
      <view v-if="loginMode === 'password'" class="input-group">
        <view class="input-label">密码</view>
        <input 
          class="input-field" 
          v-model="password" 
          type="password" 
          placeholder="请输入密码"
          placeholder-style="color: var(--text-tertiary)"
        />
      </view>

      <!-- 错误提示 -->
      <view v-if="errorMsg" class="error-msg">{{ errorMsg }}</view>

      <!-- 登录按钮 -->
      <button class="btn-primary login-btn" :loading="loading" @click="handleLogin">
        {{ loginMode === 'sms' ? '登录 / 注册' : '登录' }}
      </button>

      <!-- 微信登录 -->
      <view class="wechat-section">
        <view class="divider">
          <view class="divider-line"></view>
          <text class="divider-text">其他方式</text>
          <view class="divider-line"></view>
        </view>
        <button class="wechat-btn" :loading="wechatLoading" @click="handleWechatLogin">
          <text>微信登录</text>
        </button>
      </view>

      <!-- 底部链接 -->
      <view class="bottom-links" v-if="loginMode === 'password'">
        <text class="link" @click="switchToRegister">没有账号？立即注册</text>
      </view>
    </view>

    <!-- 协议 -->
    <view class="agreement">
      <text class="agreement-text">登录即表示同意</text>
      <text class="agreement-link" @click="openAgreement('terms')">《用户协议》</text>
      <text class="agreement-text">和</text>
      <text class="agreement-link" @click="openAgreement('privacy')">《隐私政策》</text>
    </view>
    </template>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useUserStore } from '@/store/user.js'
import { isDemo } from '@/utils/api.js'

function backToTrial() { uni.switchTab({ url: '/pages/index/index' }) }

const userStore = useUserStore()
const loginMode = ref('sms')
const phone = ref('')
const smsCode = ref('')
const password = ref('')
const countdown = ref(0)
const loading = ref(false)
const wechatLoading = ref(false)
const errorMsg = ref('')

function openAgreement(type) {
  const url = type === 'terms' ? '/pages/agreement/terms' : '/pages/agreement/privacy'
  uni.navigateTo({ url })
}

const themeClass = ref('theme-light')

import { useThemeStore } from '@/store/theme.js'
const themeStore = useThemeStore()
themeClass.value = themeStore.isDark ? 'theme-dark' : 'theme-light'

let timer = null

async function sendSms() {
  if (countdown.value > 0) return
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    errorMsg.value = '请输入正确的手机号'
    return
  }
  try {
    const { authAPI } = await import('@/utils/api.js')
    await authAPI.sendSmsCode(phone.value)
    countdown.value = 60
    timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) clearInterval(timer)
    }, 1000)
    uni.showToast({ title: '验证码已发送', icon: 'success' })
  } catch (e) {
    errorMsg.value = e.message || '发送失败'
  }
}

async function handleLogin() {
  errorMsg.value = ''
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    errorMsg.value = '请输入正确的手机号'
    return
  }
  loading.value = true
  try {
    if (loginMode.value === 'sms') {
      if (!smsCode.value || smsCode.value.length < 4) {
        errorMsg.value = '请输入验证码'
        loading.value = false
        return
      }
      await userStore.loginWithSms(phone.value, smsCode.value)
    } else {
      if (!password.value || password.value.length < 6) {
        errorMsg.value = '密码至少6位'
        loading.value = false
        return
      }
      await userStore.loginWithPassword(phone.value, password.value)
    }
    uni.switchTab({ url: '/pages/index/index' })
  } catch (e) {
    errorMsg.value = e.message || '登录失败，请重试'
  } finally {
    loading.value = false
  }
}

function switchToRegister() {
  uni.navigateTo({ url: '/pages/login/login?mode=register' })
}

async function handleWechatLogin() {
  wechatLoading.value = true
  errorMsg.value = ''
  try {
    // Simulate getting WeChat auth code
    const code = 'wx_test_auth_' + Date.now()
    await userStore.loginWithWechat(code)
    uni.switchTab({ url: '/pages/index/index' })
  } catch (e) {
    errorMsg.value = e.message || '微信登录失败'
  } finally {
    wechatLoading.value = false
  }
}
</script>

<style lang="scss" scoped>
.trial-login-note { width: min(85%, 440px); padding: 22px; margin: 50px auto; border-radius: 18px; color: var(--text-primary); line-height: 1.55; }
.trial-login-title { display: block; font-size: 24px; font-weight: 700; margin-bottom: 12px; }
.trial-login-back { margin: 16px 0 0; font-size: 15px; color: var(--text-link); background: var(--bg-input); }

.login-page {
  min-height: 100vh;
  background: var(--bg-page);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 40rpx 60rpx;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
}

.bg-decoration {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  pointer-events: none;
  .circle {
    position: absolute;
    border-radius: 50%;
    opacity: 0.08;
  }
  .circle-1 {
    width: 500rpx; height: 500rpx;
    background: var(--color-primary);
    top: -150rpx; right: -150rpx;
  }
  .circle-2 {
    width: 300rpx; height: 300rpx;
    background: var(--color-primary-light);
    bottom: 100rpx; left: -100rpx;
  }
  .circle-3 {
    width: 200rpx; height: 200rpx;
    background: var(--color-accent);
    top: 40%; left: 60%;
  }
}

.logo-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 60rpx;
  .logo-image {
    width: 160rpx; height: 160rpx;
    border-radius: 30rpx;
    margin-bottom: 24rpx;
    box-shadow: var(--shadow-md);
  }
  .app-name {
    font-size: 40rpx;
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 8rpx;
  }
  .app-slogan {
    font-size: 24rpx;
    color: var(--text-tertiary);
  }
}

.form-card {
  width: 100%;
  padding: 40rpx 32rpx;
  border-radius: 24rpx;
}

.login-tabs {
  display: flex;
  margin-bottom: 40rpx;
  border-radius: 16rpx;
  background: var(--bg-input);
  padding: 6rpx;
  .tab-item {
    flex: 1;
    text-align: center;
    padding: 16rpx;
    font-size: 28rpx;
    color: var(--text-tertiary);
    border-radius: 12rpx;
    transition: all 0.3s ease;
  }
  .tab-item.active {
    background: var(--bg-card-solid);
    color: var(--color-primary);
    font-weight: 600;
    box-shadow: var(--shadow-sm);
  }
}

.input-group {
  margin-bottom: 28rpx;
  .input-label {
    font-size: 26rpx;
    color: var(--text-secondary);
    margin-bottom: 12rpx;
    font-weight: 500;
  }
}

.sms-row {
  display: flex;
  gap: 16rpx;
  .sms-input {
    flex: 1;
  }
  .sms-btn {
    width: 200rpx;
    height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--color-primary);
    color: #fff;
    border-radius: 16rpx;
    font-size: 24rpx;
    white-space: nowrap;
    transition: all 0.3s ease;
  }
  .sms-btn.disabled {
    background: var(--border-color);
    color: var(--text-tertiary);
  }
}

.error-msg {
  color: var(--color-danger);
  font-size: 24rpx;
  margin-bottom: 16rpx;
  padding-left: 8rpx;
}

.login-btn {
  width: 100%;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 12rpx;
}

.wechat-section {
  margin-top: 36rpx;
  .divider {
    display: flex;
    align-items: center;
    gap: 16rpx;
    margin-bottom: 24rpx;
    .divider-line {
      flex: 1;
      height: 1px;
      background: var(--border-color);
    }
    .divider-text {
      font-size: 22rpx;
      color: var(--text-tertiary);
    }
  }
  .wechat-btn {
    width: 100%;
    height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
    background: #07C160;
    color: #fff;
    border: none;
    border-radius: 16rpx;
    font-size: 28rpx;
    font-weight: 500;
    .wechat-icon {
      width: 40rpx;
      height: 40rpx;
      border-radius: 50%;
      background: rgba(255,255,255,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22rpx;
      font-weight: 700;
    }
  }
}

.bottom-links {
  margin-top: 32rpx;
  text-align: center;
  .link {
    color: var(--color-primary);
    font-size: 26rpx;
  }
}

.agreement {
  margin-top: auto;
  padding-top: 40rpx;
  text-align: center;
  .agreement-text {
    font-size: 22rpx;
    color: var(--text-tertiary);
  }
  .agreement-link {
    font-size: 22rpx;
    color: var(--color-primary);
  }
}
</style>
