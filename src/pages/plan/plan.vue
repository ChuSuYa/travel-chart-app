<template>
  <view class="plan-page" :class="themeClass">
    <!-- 自定义导航栏 -->
    <view class="nav-bar">
      <text class="nav-back" @click="goBack">&#8592; 返回</text>
      <text class="nav-title">{{ plan?.title || '行程详情' }}</text>
      <text class="nav-share" @click="toShare">&#128228;</text>
    </view>

    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false" v-if="plan">
      <!-- 天气概要头部 -->
      <view class="weather-summary card-glass" @click="toWeatherDetail">
        <view class="weather-top">
          <view class="weather-info">
            <text class="weather-date">{{ plan.dateRange?.start }} - {{ plan.dateRange?.end }}</text>
            <text class="weather-temp" v-if="weather">{{ weather.tempRange }} | {{ weather.condition }}</text>
          </view>
          <text class="weather-icon" v-if="weather">{{ weather.icon }}</text>
        </view>
        <view class="weather-tags" v-if="weather">
          <text class="weather-tag" v-if="weather.uv">紫外线 {{ weather.uv }}</text>
          <text class="weather-tag" v-if="weather.aqi">AQI {{ weather.aqi }}</text>
        </view>
        <text class="weather-tip" v-if="weather?.tip">{{ weather.tip }}</text>
        <text class="weather-more">查看逐日预报 & 行李清单 &#8250;</text>
      </view>

      <!-- 预算概述 -->
      <view class="budget-bar card">
        <view class="budget-items">
          <view class="budget-item">
            <text class="budget-val">&yen;{{ plan.totalBudget || 0 }}</text>
            <text class="budget-lbl">总预算</text>
          </view>
          <view class="budget-item">
            <text class="budget-val">&yen;{{ plan.perDayBudget || 0 }}</text>
            <text class="budget-lbl">日均</text>
          </view>
          <view class="budget-item">
            <text class="budget-val">{{ plan.dayCount || 0 }}天</text>
            <text class="budget-lbl">行程</text>
          </view>
        </view>
      </view>

      <!-- 每日时间轴 -->
      <view class="section-title page-title" style="padding: 0 24rpx;">每日行程</view>
      <view v-for="(day, di) in plan.days" :key="di" class="day-card card">
        <view class="day-header">
          <text class="day-label">第{{ di + 1 }}天</text>
          <text class="day-date">{{ day.date }}</text>
          <text class="day-weather" v-if="day.weather">{{ day.weather.icon }} {{ day.weather.temp }}</text>
        </view>
        <view class="day-timeline">
          <view v-for="(item, ii) in day.items" :key="ii" class="timeline-item">
            <view class="tl-dot" :class="item.type"></view>
            <view class="tl-line" v-if="ii < day.items.length - 1"></view>
            <view class="tl-content">
              <text class="tl-time">{{ item.time }}</text>
              <view class="tl-card">
                <text class="tl-name">{{ item.name }}</text>
                <text class="tl-desc" v-if="item.description">{{ item.description }}</text>
                <view class="tl-meta">
                  <text class="tl-cost" v-if="item.cost">&yen;{{ item.cost }}</text>
                  <text class="tl-duration" v-if="item.duration">{{ item.duration }}</text>
                  <text class="tl-type-tag">{{ typeLabel(item.type) }}</text>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <!-- 底部操作 -->
      <view class="action-bar">
        <button class="btn-primary" @click="regenerate">重新生成</button>
        <button class="btn-secondary" @click="savePlan">保存行程</button>
      </view>
      <view style="height: 120rpx;"></view>
    </scroll-view>

    <!-- 空状态 -->
    <view v-else class="empty-state">
      <text class="empty-icon">&#128747;</text>
      <text class="empty-text">还没有生成行程</text>
      <button class="btn-primary" @click="goHome">去创建行程</button>
    </view>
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
const plan = computed(() => planStore.currentPlan)
const weather = ref(null)

onMounted(async () => {
  if (plan.value?.planId) {
    try {
      weather.value = await weatherAPI.getWeatherSummary(plan.value.planId)
    } catch (e) {}
  }
})

function typeLabel(type) {
  const map = { food: '餐饮', drink: '饮品', play: '游玩', enjoy: '休闲', transport: '交通', hotel: '住宿' }
  return map[type] || type
}

function goBack() { uni.navigateBack() }
function goHome() { uni.switchTab({ url: '/pages/index/index' }) }
function toShare() {
  uni.navigateTo({ url: '/pages/share/share' })
}
function toWeatherDetail() {
  uni.navigateTo({ url: '/pages/plan-weather/plan-weather' })
}
async function regenerate() {
  try {
    await planStore.regeneratePlan(plan.value.planId, {})
    uni.showToast({ title: '已重新生成', icon: 'success' })
  } catch (e) {
    uni.showToast({ title: e.message, icon: 'none' })
  }
}
async function savePlan() {
  try {
    await planStore.savePlan(plan.value.planId, { status: 'SAVED' })
    uni.showToast({ title: '已保存', icon: 'success' })
  } catch (e) {
    uni.showToast({ title: e.message, icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.plan-page {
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
  .nav-back, .nav-share {
    font-size: 28rpx;
    color: var(--color-primary);
  }
  .nav-title {
    font-size: 32rpx;
    font-weight: 700;
    color: var(--text-primary);
  }
}

.page-scroll {
  height: calc(100vh - 88px - env(safe-area-inset-top));
}

.weather-summary {
  margin: 16rpx 24rpx;
  padding: 24rpx;
  border-radius: 20rpx;
  .weather-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12rpx;
    .weather-date {
      font-size: 26rpx;
      color: var(--text-secondary);
      display: block;
    }
    .weather-temp {
      font-size: 36rpx;
      font-weight: 700;
      color: var(--text-primary);
    }
    .weather-icon {
      font-size: 56rpx;
    }
  }
  .weather-tags {
    display: flex;
    gap: 12rpx;
    margin-bottom: 12rpx;
    .weather-tag {
      font-size: 22rpx;
      padding: 4rpx 16rpx;
      border-radius: 20rpx;
      background: var(--bg-input);
      color: var(--text-secondary);
    }
  }
  .weather-tip {
    font-size: 24rpx;
    color: var(--color-warning);
  }
  .weather-more {
    font-size: 24rpx;
    color: var(--color-primary);
    margin-top: 8rpx;
  }
}

.budget-bar {
  margin: 16rpx 24rpx;
  .budget-items {
    display: flex;
    justify-content: space-around;
    .budget-item {
      text-align: center;
      .budget-val {
        font-size: 32rpx;
        font-weight: 700;
        color: var(--color-primary);
        display: block;
      }
      .budget-lbl {
        font-size: 22rpx;
        color: var(--text-tertiary);
      }
    }
  }
}

.day-card {
  margin: 16rpx 24rpx;
  .day-header {
    display: flex;
    align-items: center;
    gap: 16rpx;
    margin-bottom: 20rpx;
    .day-label {
      font-size: 28rpx;
      font-weight: 700;
      color: var(--color-primary);
    }
    .day-date {
      font-size: 24rpx;
      color: var(--text-secondary);
      flex: 1;
    }
    .day-weather {
      font-size: 24rpx;
      color: var(--text-tertiary);
    }
  }
}

.day-timeline {
  padding-left: 20rpx;
  .timeline-item {
    display: flex;
    position: relative;
    .tl-dot {
      width: 16rpx; height: 16rpx;
      border-radius: 50%;
      background: var(--color-primary);
      margin-top: 8rpx;
      flex-shrink: 0;
      position: relative;
      z-index: 2;
    }
    .tl-dot.food { background: #FF6B35; }
    .tl-dot.drink { background: #9B59B6; }
    .tl-dot.play { background: #3498DB; }
    .tl-dot.enjoy { background: #2ECC71; }
    .tl-dot.transport { background: #95A5A6; }
    .tl-dot.hotel { background: #F39C12; }
    .tl-line {
      position: absolute;
      left: 7rpx;
      top: 24rpx;
      width: 2rpx;
      height: calc(100% - 8rpx);
      background: var(--divider);
      z-index: 1;
    }
    .tl-content {
      margin-left: 16rpx;
      padding-bottom: 24rpx;
      flex: 1;
      .tl-time {
        font-size: 22rpx;
        color: var(--text-tertiary);
        margin-bottom: 6rpx;
        display: block;
      }
      .tl-card {
        background: var(--bg-input);
        border-radius: 16rpx;
        padding: 16rpx;
        .tl-name {
          font-size: 28rpx;
          font-weight: 600;
          color: var(--text-primary);
          display: block;
          margin-bottom: 4rpx;
        }
        .tl-desc {
          font-size: 24rpx;
          color: var(--text-secondary);
          display: block;
          margin-bottom: 8rpx;
        }
        .tl-meta {
          display: flex;
          gap: 16rpx;
          .tl-cost { color: var(--color-danger); font-size: 24rpx; }
          .tl-duration { color: var(--text-tertiary); font-size: 24rpx; }
          .tl-type-tag {
            font-size: 20rpx;
            padding: 2rpx 12rpx;
            border-radius: 10rpx;
            background: var(--bg-glass);
            color: var(--text-tertiary);
          }
        }
      }
    }
  }
}

.action-bar {
  display: flex;
  gap: 16rpx;
  padding: 24rpx;
  .btn-primary { flex: 2; }
  .btn-secondary {
    flex: 1;
    background: var(--bg-card);
    color: var(--color-primary);
    border: 2rpx solid var(--color-primary);
    border-radius: 50rpx;
    font-size: 28rpx;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 70vh;
  .empty-icon { font-size: 80rpx; margin-bottom: 24rpx; }
  .empty-text { font-size: 28rpx; color: var(--text-tertiary); margin-bottom: 40rpx; }
}
</style>
