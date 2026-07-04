<template>
  <view class="profile-edit-page" :class="themeClass">
    <!-- 自定义导航栏 -->
    <view class="nav-bar">
      <view class="nav-left" @click="goBack">
        <text class="nav-back">&#8249;</text>
      </view>
      <text class="nav-title">个人资料</text>
      <view class="nav-right"></view>
    </view>

    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false">
      <!-- 头像区域 -->
      <view class="section card card-glass">
        <view class="avatar-row" @click="handleAvatarTap">
          <text class="section-label">头像</text>
          <view class="avatar-wrapper">
            <image
              v-if="profile.avatarUrl"
              class="avatar-image"
              :src="profile.avatarUrl"
              mode="aspectFill"
            />
            <view v-else class="avatar-placeholder">
              <text class="avatar-initial">{{ avatarInitial }}</text>
            </view>
          </view>
          <text class="menu-arrow">&#8250;</text>
        </view>
      </view>

      <!-- 昵称区域 -->
      <view class="section card card-glass">
        <text class="section-title">昵称</text>
        <view class="nickname-row">
          <input
            class="nickname-input"
            v-model="editNickname"
            placeholder="请输入昵称"
            placeholder-style="color: var(--text-tertiary)"
            maxlength="20"
          />
          <button
            class="save-btn"
            :class="{ disabled: !nicknameChanged }"
            :disabled="!nicknameChanged || saving"
            :loading="saving"
            @click="saveNickname"
          >保存</button>
        </view>
      </view>

      <!-- 手机号区域 -->
      <view class="section card card-glass">
        <text class="section-title">手机号</text>
        <view class="info-row">
          <text class="info-value">{{ profile.phone || '未绑定' }}</text>
        </view>
      </view>

      <!-- 错误提示 -->
      <view v-if="errorMsg" class="error-msg">{{ errorMsg }}</view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useThemeStore } from '@/store/theme.js'
import { useUserStore } from '@/store/user.js'
import { profileAPI, userAPI } from '@/utils/api.js'

const themeStore = useThemeStore()
const userStore = useUserStore()

const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')

const profile = ref({ nickname: '', avatarUrl: '', phone: '' })
const editNickname = ref('')
const saving = ref(false)
const errorMsg = ref('')

const avatarInitial = computed(() => {
  const name = profile.value.nickname || '?'
  return name.charAt(0)
})

const nicknameChanged = computed(() => {
  return editNickname.value !== profile.value.nickname && editNickname.value.trim() !== ''
})

onMounted(async () => {
  try {
    const data = await profileAPI.getProfile()
    profile.value = {
      nickname: data.nickname || '旅行者',
      avatarUrl: data.avatarUrl || '',
      phone: data.phone || ''
    }
    editNickname.value = profile.value.nickname
  } catch (e) {
    errorMsg.value = '加载用户信息失败'
  }
})

function handleAvatarTap() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['album', 'camera'],
    success: async (res) => {
      const filePath = res.tempFilePaths[0]
      try {
        uni.showLoading({ title: '上传中...' })
        const data = await userAPI.uploadAvatar(filePath)
        profile.value.avatarUrl = data.avatarUrl
        uni.hideLoading()
        uni.showToast({ title: '头像更新成功', icon: 'success' })
      } catch (e) {
        uni.hideLoading()
        uni.showToast({ title: e.message || '上传失败', icon: 'none' })
      }
    }
  })
}

async function saveNickname() {
  if (!nicknameChanged.value || saving.value) return
  saving.value = true
  errorMsg.value = ''
  try {
    const data = await profileAPI.updateProfile({ nickname: editNickname.value.trim() })
    profile.value.nickname = data.nickname
    profile.value.avatarUrl = data.avatarUrl || ''
    uni.showToast({ title: '保存成功', icon: 'success' })
  } catch (e) {
    errorMsg.value = e.message || '保存失败'
  } finally {
    saving.value = false
  }
}

function goBack() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.profile-edit-page {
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
  .nav-back { font-size: 48rpx; color: var(--text-primary); line-height: 1; padding: 8rpx; }
  .nav-left { width: 60rpx; display: flex; align-items: center; }
  .nav-right { width: 60rpx; }
}

.page-scroll {
  height: calc(100vh - 88px - env(safe-area-inset-top));
}

.section {
  margin: 24rpx;
  padding: 24rpx;
  border-radius: 24rpx;
  .section-title {
    font-size: 28rpx;
    font-weight: 600;
    color: var(--text-primary);
    display: block;
    margin-bottom: 16rpx;
  }
  .section-label {
    font-size: 28rpx;
    font-weight: 600;
    color: var(--text-primary);
  }
}

.avatar-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  .avatar-wrapper {
    flex: 1;
    display: flex;
    justify-content: flex-end;
    margin-right: 12rpx;
  }
  .avatar-image {
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
  }
  .avatar-placeholder {
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    background: var(--btn-gradient);
    display: flex;
    align-items: center;
    justify-content: center;
    .avatar-initial {
      font-size: 36rpx;
      font-weight: 700;
      color: #fff;
    }
  }
  .menu-arrow {
    font-size: 28rpx;
    color: var(--text-tertiary);
  }
}

.nickname-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
  .nickname-input {
    flex: 1;
    height: 80rpx;
    background: var(--bg-input);
    border-radius: 16rpx;
    padding: 0 24rpx;
    font-size: 28rpx;
    color: var(--text-primary);
  }
  .save-btn {
    width: 140rpx;
    height: 80rpx;
    background: var(--btn-gradient);
    color: #fff;
    border-radius: 50rpx;
    font-size: 28rpx;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    padding: 0;
    line-height: 80rpx;
    &.disabled {
      opacity: 0.5;
    }
  }
}

.info-row {
  padding: 20rpx 24rpx;
  background: var(--bg-input);
  border-radius: 16rpx;
  .info-value {
    font-size: 28rpx;
    color: var(--text-secondary);
  }
}

.error-msg {
  margin: 0 24rpx;
  padding: 16rpx 24rpx;
  background: rgba(255, 77, 79, 0.1);
  border-radius: 12rpx;
  color: var(--color-danger);
  font-size: 24rpx;
}
</style>
