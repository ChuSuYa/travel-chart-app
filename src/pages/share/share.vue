<template>
  <view class="share-page" :class="themeClass">
    <view class="nav-bar">
      <text class="nav-back" @click="goBack">&#8592; 返回</text>
      <text class="nav-title">分享行程</text>
      <view class="nav-right"></view>
    </view>

    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false">
      <!-- 分享卡片预览 -->
      <view class="share-card card-glass" v-if="plan">
        <view class="card-cover">
          <text class="cover-icon">&#127758;</text>
          <text class="cover-title">{{ plan.title || '我的旅行' }}</text>
        </view>
        <view class="card-body">
          <view class="card-row">
            <text class="card-label">目的地</text>
            <text class="card-value">{{ plan.destinations?.join(' · ') || '-' }}</text>
          </view>
          <view class="card-row">
            <text class="card-label">日期</text>
            <text class="card-value">{{ plan.dateRange?.start }} - {{ plan.dateRange?.end }}</text>
          </view>
          <view class="card-row">
            <text class="card-label">预算</text>
            <text class="card-value">&yen;{{ plan.totalBudget || 0 }}</text>
          </view>
          <view class="card-row">
            <text class="card-label">节奏</text>
            <text class="card-value">{{ plan.pace || '适中' }}</text>
          </view>
        </view>
        <view class="card-highlights" v-if="plan.highlights?.length">
          <text class="highlights-title">行程亮点</text>
          <view class="highlight-tags">
            <text v-for="h in plan.highlights" :key="h" class="tag active">{{ h }}</text>
          </view>
        </view>
        <view class="card-qr">
          <text class="qr-placeholder">[二维码]</text>
          <text class="qr-tip">扫码查看完整攻略</text>
        </view>
      </view>

      <!-- 分享渠道 -->
      <view class="section card">
        <text class="section-title">分享到</text>
        <view class="share-channels">
          <view 
            v-for="ch in channels" 
            :key="ch.key"
            class="channel-item"
            @click="shareTo(ch.key)"
          >
            <text class="channel-icon">{{ ch.icon }}</text>
            <text class="channel-name">{{ ch.name }}</text>
          </view>
        </view>
      </view>

      <view style="height: 60rpx;"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePlanStore } from '@/store/plan.js'
import { useThemeStore } from '@/store/theme.js'
import { shareAPI } from '@/utils/api.js'

const planStore = usePlanStore()
const themeStore = useThemeStore()
const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')
const plan = computed(() => planStore.currentPlan)

const channels = [
  { key: 'wechat', name: '微信好友', icon: '\uD83D\uDCAC' },
  { key: 'moments', name: '朋友圈', icon: '\uD83D\uDD38' },
  { key: 'douyin', name: '抖音', icon: '\uD83C\uDFAC' },
  { key: 'qq', name: 'QQ空间', icon: '\uD83D\uDD8C' },
  { key: 'xiaohongshu', name: '小红书', icon: '\uD83D\uDCD5' },
  { key: 'instagram', name: 'Instagram', icon: '\uD83D\uDCF7' }
]

onMounted(async () => {
  if (plan.value?.planId) {
    try {
      await shareAPI.generateShareCard(plan.value.planId)
    } catch (e) {}
  }
})

function goBack() { uni.navigateBack() }
function shareTo(channel) {
  uni.showToast({ title: `分享到 ${channel}`, icon: 'none' })
  // 实际分享逻辑对接各平台SDK
}
</script>

<style lang="scss" scoped>
.share-page {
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
  .nav-back { font-size: 28rpx; color: var(--color-primary); }
  .nav-title { font-size: 32rpx; font-weight: 700; color: var(--text-primary); }
  .nav-right { width: 80rpx; }
}
.page-scroll { height: calc(100vh - 88px - env(safe-area-inset-top)); }
.share-card {
  margin: 24rpx;
  border-radius: 24rpx;
  overflow: hidden;
  .card-cover {
    background: var(--btn-gradient);
    padding: 48rpx 24rpx;
    text-align: center;
    .cover-icon { font-size: 64rpx; display: block; }
    .cover-title { font-size: 36rpx; font-weight: 700; color: #fff; margin-top: 12rpx; display: block; }
  }
  .card-body {
    padding: 24rpx;
    .card-row {
      display: flex;
      justify-content: space-between;
      padding: 12rpx 0;
      border-bottom: 1px solid var(--divider);
      .card-label { font-size: 26rpx; color: var(--text-tertiary); }
      .card-value { font-size: 26rpx; color: var(--text-primary); font-weight: 500; }
    }
  }
  .card-highlights {
    padding: 0 24rpx 24rpx;
    .highlights-title { font-size: 26rpx; color: var(--text-secondary); display: block; margin-bottom: 12rpx; }
    .highlight-tags { display: flex; flex-wrap: wrap; gap: 8rpx; }
  }
  .card-qr {
    text-align: center;
    padding: 24rpx;
    background: var(--bg-input);
    .qr-placeholder {
      display: inline-block;
      width: 120rpx; height: 120rpx;
      line-height: 120rpx;
      background: var(--bg-card);
      border-radius: 12rpx;
      font-size: 24rpx;
      color: var(--text-tertiary);
    }
    .qr-tip { font-size: 22rpx; color: var(--text-tertiary); display: block; margin-top: 8rpx; }
  }
}
.section {
  margin: 16rpx 24rpx;
  .section-title {
    font-size: 28rpx;
    font-weight: 600;
    color: var(--text-primary);
    display: block;
    margin-bottom: 20rpx;
  }
}
.share-channels {
  display: flex;
  flex-wrap: wrap;
  gap: 20rpx;
  .channel-item {
    width: calc(33.33% - 14rpx);
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20rpx;
    border-radius: 16rpx;
    background: var(--bg-input);
    .channel-icon { font-size: 44rpx; margin-bottom: 8rpx; }
    .channel-name { font-size: 22rpx; color: var(--text-secondary); }
  }
}
</style>
