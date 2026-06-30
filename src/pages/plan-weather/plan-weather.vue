<template>
  <view class="pw-page" :class="themeClass">
    <view class="nav-bar">
      <text class="nav-back" @click="goBack">&#8592; 返回</text>
      <text class="nav-title">天气详情</text>
      <view class="nav-right"></view>
    </view>

    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false">
      <!-- 气候概要 -->
      <view class="section card-glass" v-if="weather">
        <text class="section-label">气候概要</text>
        <view class="climate-summary">
          <text class="climate-desc">{{ weather.summary || '暂无气候数据' }}</text>
          <view class="climate-alerts" v-if="weather.alerts?.length">
            <view v-for="a in weather.alerts" :key="a" class="alert-item">
              <text class="alert-icon">&#9888;</text>
              <text class="alert-text">{{ a }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 逐日预报 -->
      <view class="section">
        <text class="section-label" style="padding-left: 24rpx;">逐日预报</text>
        <view class="daily-list">
          <view v-for="(d, i) in dailyForecast" :key="i" class="daily-card card">
            <view class="daily-left">
              <text class="daily-date">{{ d.date }}</text>
              <text class="daily-weekday">{{ d.weekday }}</text>
            </view>
            <view class="daily-icon">{{ d.icon }}</view>
            <view class="daily-temps">
              <text class="daily-high">{{ d.high }}&#176;</text>
              <text class="daily-low">{{ d.low }}&#176;</text>
            </view>
            <view class="daily-detail">
              <text class="daily-desc">{{ d.description }}</text>
              <text class="daily-humidity" v-if="d.humidity">湿度 {{ d.humidity }}%</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 行李清单 -->
      <view class="section card" v-if="packingList?.length">
        <text class="section-label">行李智能清单</text>
        <view class="packing-grid">
          <view v-for="(item, i) in packingList" :key="i" class="packing-item">
            <text class="packing-check">&#9744;</text>
            <text class="packing-name">{{ item }}</text>
          </view>
        </view>
      </view>

      <!-- 穿衣指数 -->
      <view class="section card" v-if="weather?.dressIndex">
        <text class="section-label">穿衣建议</text>
        <text class="dress-text">{{ weather.dressIndex }}</text>
      </view>

      <view style="height: 60rpx;"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { usePlanStore } from '@/store/plan.js'
import { useThemeStore } from '@/store/theme.js'
import { weatherAPI } from '@/utils/api.js'

const planStore = usePlanStore()
const themeStore = useThemeStore()
const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')

const weather = ref(null)
const dailyForecast = ref([])
const packingList = ref([])

onMounted(async () => {
  const planId = planStore.planId
  if (!planId) {
    uni.showToast({ title: '请先生成行程', icon: 'none' })
    return
  }
  try {
    const [summary, forecast, packing] = await Promise.all([
      weatherAPI.getWeatherSummary(planId),
      weatherAPI.getDailyForecast(planId),
      weatherAPI.getPackingList(planId)
    ])
    weather.value = summary
    dailyForecast.value = forecast || []
    packingList.value = packing || []
  } catch (e) {
    uni.showToast({ title: '天气数据加载失败', icon: 'none' })
  }
})

function goBack() { uni.navigateBack() }
</script>

<style lang="scss" scoped>
.pw-page {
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
.section { margin-bottom: 20rpx; }
.section-label {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--text-primary);
  display: block;
  margin-bottom: 16rpx;
}
.climate-summary {
  .climate-desc {
    font-size: 26rpx;
    color: var(--text-secondary);
    line-height: 1.6;
  }
  .climate-alerts { margin-top: 16rpx; }
  .alert-item {
    display: flex;
    align-items: flex-start;
    gap: 8rpx;
    padding: 12rpx;
    background: rgba(250, 173, 20, 0.1);
    border-radius: 12rpx;
    margin-bottom: 8rpx;
    .alert-icon { font-size: 24rpx; color: var(--color-warning); }
    .alert-text { font-size: 24rpx; color: var(--color-warning); flex: 1; }
  }
}
.daily-list {
  .daily-card {
    display: flex;
    align-items: center;
    margin: 8rpx 24rpx;
    padding: 20rpx 24rpx;
    .daily-left {
      width: 140rpx;
      .daily-date { font-size: 26rpx; color: var(--text-primary); font-weight: 500; display: block; }
      .daily-weekday { font-size: 22rpx; color: var(--text-tertiary); }
    }
    .daily-icon { font-size: 44rpx; width: 60rpx; text-align: center; }
    .daily-temps {
      width: 100rpx;
      text-align: right;
      .daily-high { font-size: 28rpx; color: var(--color-danger); font-weight: 600; display: block; }
      .daily-low { font-size: 24rpx; color: var(--color-info); }
    }
    .daily-detail {
      flex: 1;
      margin-left: 20rpx;
      .daily-desc { font-size: 24rpx; color: var(--text-secondary); display: block; }
      .daily-humidity { font-size: 22rpx; color: var(--text-tertiary); }
    }
  }
}
.packing-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  .packing-item {
    display: flex;
    align-items: center;
    gap: 8rpx;
    background: var(--bg-input);
    padding: 10rpx 20rpx;
    border-radius: 12rpx;
    .packing-check { font-size: 24rpx; color: var(--text-tertiary); }
    .packing-name { font-size: 24rpx; color: var(--text-primary); }
  }
}
.dress-text { font-size: 26rpx; color: var(--text-secondary); line-height: 1.6; display: block; }
</style>
