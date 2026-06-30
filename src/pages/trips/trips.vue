<template>
  <view class="page" :class="themeClass">
    <view class="header">
      <text class="title">行程库</text>
    </view>
    <view class="content">
      <view class="empty-state" v-if="trips.length === 0">
        <text class="empty-icon">📋</text>
        <text class="empty-text">暂未创建行程</text>
        <text class="empty-sub">点击右下角"+"开始规划你的旅行</text>
      </view>
      <view class="trip-list" v-else>
        <view class="trip-card" v-for="trip in trips" :key="trip.id">
          <text class="trip-name">{{ trip.name }}</text>
          <text class="trip-date">{{ trip.startDate }} ~ {{ trip.endDate }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useThemeStore } from '@/store/theme.js'

const themeStore = useThemeStore()
const themeClass = computed(() => themeStore.currentTheme)
const trips = ref([])
</script>

<style lang="scss" scoped>
@import '@/common/global.scss';

.page {
  min-height: 100vh;
  background: var(--bg-page);
  padding: 88rpx 32rpx 32rpx;
}

.header {
  padding: 32rpx 0;
}

.title {
  font-size: 40rpx;
  font-weight: 700;
  color: var(--text-primary);
}

.content {
  flex: 1;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 32rpx;
}

.empty-text {
  font-size: 32rpx;
  color: var(--text-secondary);
  margin-bottom: 12rpx;
}

.empty-sub {
  font-size: 26rpx;
  color: var(--text-hint);
}

.trip-card {
  background: var(--bg-card);
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
}

.trip-name {
  font-size: 32rpx;
  font-weight: 600;
  color: var(--text-primary);
}

.trip-date {
  font-size: 26rpx;
  color: var(--text-secondary);
  margin-top: 8rpx;
}
</style>
