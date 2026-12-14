<template>
  <view class="trips-page" :class="themeClass">
    <!-- Navigation Bar -->
    <view class="nav-bar">
      <view class="nav-left"></view>
      <text class="nav-title">行程库</text>
      <view class="nav-right"></view>
    </view>

    <!-- Tab Bar -->
    <view class="tab-bar" :class="themeClass">
      <view
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-item"
        :class="{ active: currentTab === tab.key }"
        @click="switchTab(tab.key)"
      >
        <text class="tab-text">{{ tab.label }}</text>
        <text class="tab-count" v-if="tabCounts[tab.key]">{{ tabCounts[tab.key] }}</text>
      </view>
      <view v-if="!isDemo" class="tab-indicator" :style="{ left: indicatorLeft }"></view>
    </view>

    <!-- Scrollable Content -->
    <scroll-view
      class="page-scroll"
      scroll-y
      enhanced
      :show-scrollbar="false"
      :refresher-enabled="true"
      :refresher-triggered="refresherTriggered"
      @refresherrefresh="onRefresh"
      @scrolltolower="onLoadMore"
    >
      <!-- Loading State -->
      <view class="loading-state" v-if="loading && list.length === 0">
        <view class="skeleton-card" v-for="i in 3" :key="i">
          <view class="sk-photo shimmer"></view>
          <view class="sk-body">
            <view class="sk-line sk-title shimmer"></view>
            <view class="sk-line sk-date shimmer"></view>
            <view class="sk-line sk-meta shimmer"></view>
          </view>
        </view>
      </view>

      <!-- Empty State -->
      <view class="empty-state" v-else-if="!loading && list.length === 0">
        <view class="empty-illustration">
          <text class="empty-icon">{{ emptyConfig.icon }}</text>
        </view>
        <text class="empty-text">{{ emptyConfig.text }}</text>
        <text class="empty-sub">{{ emptyConfig.sub }}</text>
        <button v-if="emptyConfig.showCta" class="btn-primary empty-cta" @click="emptyConfig.ctaAction">
          {{ emptyConfig.ctaLabel }}
        </button>
      </view>

      <!-- Trip List -->
      <view class="trip-list" v-else>
        <view
          v-for="trip in list"
          :key="trip.id || trip.planId"
          class="trip-card-wrapper"
        >
          <view
            class="trip-swipe-container"
            @touchstart="onTouchStart($event, trip)"
            @touchmove="onTouchMove($event, trip)"
            @touchend="onTouchEnd($event, trip)"
          >
            <!-- Swipe Background Actions -->
            <view v-if="!isDemo" class="swipe-actions">
              <view class="swipe-action action-delete" @click.stop="confirmDelete(trip)">
                <text class="action-icon">🗑</text>
                <text class="action-label">删除</text>
              </view>
              <view class="swipe-action action-clone" @click.stop="cloneTrip(trip)">
                <text class="action-icon">📋</text>
                <text class="action-label">克隆</text>
              </view>
              <view class="swipe-action action-share" @click.stop="shareTrip(trip)">
                <text class="action-icon">📤</text>
                <text class="action-label">分享</text>
              </view>
            </view>

            <!-- Trip Card -->
            <view class="trip-card" :class="{ swiped: swipedTripId === (trip.id || trip.planId) }" @click="openTrip(trip)">
              <!-- Photo / Placeholder -->
              <view class="card-photo">
                <image
                  v-if="trip.coverImage"
                  :src="trip.coverImage"
                  class="photo-img"
                  mode="aspectFill"
                />
                <view v-else class="photo-placeholder" :class="'gradient-' + (tripIndex(trip) % 4)">
                  <text class="photo-emoji">{{ destinationEmoji(trip) }}</text>
                </view>
                <view class="photo-badge status-badge" :class="'status-' + (trip.status || 'planning')">
                  {{ statusLabel(trip.status) }}
                </view>
              </view>

              <!-- Card Body -->
              <view class="card-body">
                <view class="card-header">
                  <text class="card-title">{{ trip.title || '未命名行程' }}</text>
                  <view class="pace-badge" :class="'pace-' + (trip.pace || 'moderate')">
                    {{ paceLabel(trip.pace) }}
                  </view>
                </view>

                <text class="card-dest" v-if="trip.destinations?.length">
                  📍 {{ trip.destinations.join(' · ') }}
                </text>

                <view class="card-meta">
                  <view class="meta-item">
                    <text class="meta-icon">📅</text>
                    <text class="meta-text">{{ formatDateRange(trip) }}</text>
                  </view>
                  <view class="meta-item">
                    <text class="meta-icon">💰</text>
                    <text class="meta-text">¥{{ trip.totalBudget || '--' }}</text>
                  </view>
                  <view class="meta-item">
                    <text class="meta-icon">📆</text>
                    <text class="meta-text">{{ trip.dayCount || 0 }}天</text>
                  </view>
                </view>

                <!-- Shared trips show extra info -->
                <view class="card-share-info" v-if="trip.status === 'shared' && trip.shareCount">
                  <text class="share-count-text">❤️ {{ trip.shareCount }}次分享</text>
                  <text class="share-author" v-if="trip.author">by {{ trip.author }}</text>
                </view>
              </view>

              <!-- Chevron -->
              <view class="card-chevron">
                <text>›</text>
              </view>
            </view>
          </view>
          <view v-if="isDemo" class="demo-trip-actions">
            <button :disabled="cloningTrip" @click="cloneTrip(trip)">复制行程</button>
            <button @click="confirmDelete(trip)">删除行程</button>
          </view>
        </view>

        <!-- Load More -->
        <view class="load-more" v-if="list.length > 0">
          <text class="load-more-text" v-if="loadingMore">加载中...</text>
          <text class="load-more-text" v-else-if="!hasMore">— 没有更多了 —</text>
          <text class="load-more-text" v-else>上拉加载更多</text>
        </view>
      </view>

      <view style="height: 40rpx;"></view>
    </scroll-view>

    <!-- Delete Confirm Modal -->
    <view class="modal-overlay" v-if="deleteModalVisible" @click="deleteModalVisible = false">
      <view class="modal-content card" @click.stop>
        <text class="modal-title">确认删除</text>
        <text class="modal-body">删除后无法恢复，确定要删除「{{ tripToDelete?.title }}」吗？</text>
        <view class="modal-actions">
          <button class="modal-btn cancel-btn" @click="deleteModalVisible = false">取消</button>
          <button class="modal-btn confirm-btn" @click="doDelete">确认删除</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useThemeStore } from '@/store/theme.js'
import { isDemo, planAPI } from '@/utils/api.js'

const themeStore = useThemeStore()
const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')

// Tabs
const tabs = isDemo ? [{ key: 'planning', label: '本机已保存' }] : [
  { key: 'planning', label: '规划中' },
  { key: 'traveled', label: '已出行' },
  { key: 'shared', label: '已分享' }
]
const currentTab = ref('planning')
const tabCounts = ref({})

// List state
const list = ref([])
const loading = ref(false)
const loadingMore = ref(false)
const page = ref(1)
const hasMore = ref(true)
const refresherTriggered = ref(false)

// Swipe state
const swipedTripId = ref(null)
const touchStartX = ref(0)
const touchStartY = ref(0)
const touchMoved = ref(false)

// Delete modal
const deleteModalVisible = ref(false)
const tripToDelete = ref(null)
const cloningTrip = ref(false)

// Tab indicator position
const indicatorLeft = computed(() => {
  const idx = tabs.findIndex(t => t.key === currentTab.value)
  return (idx * 33.33) + '%'
})

// Empty state config per tab
const emptyConfig = computed(() => {
  const configs = {
    planning: {
      icon: '📝',
      text: '还没有规划中的行程',
      sub: '去首页创建你的第一个旅行计划吧',
      showCta: true,
      ctaLabel: '创建行程',
      ctaAction: () => {
        uni.setStorageSync('create_from', 'trips')
        uni.navigateTo({ url: '/pages/create/create' })
      }
    },
    traveled: {
      icon: '✈️',
      text: '还没有出行记录',
      sub: '完成一次旅行后，这里会显示你的足迹',
      showCta: false
    },
    shared: {
      icon: '📤',
      text: '还没有分享过行程',
      sub: '分享你的精彩旅程，让更多人看到',
      showCta: false
    }
  }
  return configs[currentTab.value] || configs.planning
})

// Status mapping
function statusLabel(status) {
  const map = {
    planning: '规划中',
    traveled: '已出行',
    shared: '已分享',
    saved: '已保存',
    draft: '草稿'
  }
  return map[status] || status || '规划中'
}

// Pace mapping
function paceLabel(pace) {
  const map = {
    relaxed: '悠闲',
    moderate: '适中',
    intense: '紧凑',
    fast: '暴走'
  }
  return map[pace] || pace || '适中'
}

// Destination emoji placeholder
function destinationEmoji(trip) {
  const cityEmojis = {
    '北京': '🏯', '上海': '🌃', '杭州': '🛶', '成都': '🐼',
    '西安': '🏛', '重庆': '🌉', '大理': '🏔', '丽江': '🏘',
    '三亚': '🏖', '厦门': '🌊', '青岛': '🍺', '苏州': '🏡',
    '南京': '🏰', '武汉': '🌉', '长沙': '🌶', '广州': '🍵',
    '深圳': '🏙', '昆明': '🌺', '桂林': '🏞', '拉萨': '🏔',
    '东京': '🗼', '大阪': '🏯', '京都': '⛩', '首尔': '🏯',
    '曼谷': '🛕', '普吉': '🏝', '巴厘岛': '🌴', '新加坡': '🦁',
    '巴黎': '🗼', '伦敦': '🎡', '纽约': '🗽', '罗马': '🏛'
  }
  if (trip.destinations?.length) {
    for (const dest of trip.destinations) {
      for (const [city, emoji] of Object.entries(cityEmojis)) {
        if (dest.includes(city)) return emoji
      }
    }
  }
  return '🌍'
}

// Trip index helper for gradient rotation
function tripIndex(trip) {
  return list.value.indexOf(trip)
}

// Format date range
function formatDateRange(trip) {
  if (trip.dateRange?.start && trip.dateRange?.end) {
    return `${trip.dateRange.start} ~ ${trip.dateRange.end}`
  }
  if (trip.startDate && trip.endDate) {
    return `${trip.startDate} ~ ${trip.endDate}`
  }
  return '日期待定'
}

// Load data
async function loadData(reset = false) {
  if (reset) {
    page.value = 1
    hasMore.value = true
    list.value = []
  }

  if (loading.value) return

  if (reset) {
    loading.value = true
  } else {
    loadingMore.value = true
  }

  try {
    const statusMap = {
      planning: 'planning',
      traveled: 'traveled',
      shared: 'shared'
    }
    const data = await planAPI.listPlans({
      status: statusMap[currentTab.value],
      page: page.value,
      size: 20
    })
    const records = data?.records || data || []
    if (reset) {
      list.value = records
    } else {
      list.value.push(...records)
    }
    hasMore.value = records.length >= 20
    page.value++
  } catch (e) {
    if (reset) {
      list.value = []
    }
    console.error('Failed to load trips:', e)
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

// Load tab counts
async function loadTabCounts() {
  try {
    const statuses = ['planning', 'traveled', 'shared']
    const counts = {}
    for (const status of statuses) {
      try {
        const data = await planAPI.listPlans({ status, page: 1, size: 1 })
        const total = data?.total ?? data?.length ?? 0
        // Only show count if we can get it; listPlans may not return total
        // We'll just show what we have
      } catch (e) {}
    }
  } catch (e) {}
}

// Switch tab
function switchTab(key) {
  if (currentTab.value === key) return
  currentTab.value = key
  swipedTripId.value = null
  loadData(true)
}

// Pull to refresh
async function onRefresh() {
  refresherTriggered.value = true
  await loadData(true)
  refresherTriggered.value = false
}

// Load more
function onLoadMore() {
  if (!hasMore.value || loadingMore.value || loading.value) return
  loadData(false)
}

// Touch handlers for swipe
function onTouchStart(e, trip) {
  if (isDemo) return
  touchStartX.value = e.touches[0].clientX
  touchStartY.value = e.touches[0].clientY
  touchMoved.value = false
}

function onTouchMove(e, trip) {
  if (isDemo) return
  const dx = e.touches[0].clientX - touchStartX.value
  const dy = e.touches[0].clientY - touchStartY.value

  // Only horizontal swipe (ignore vertical scroll)
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
    touchMoved.value = true
    if (dx < -50) {
      swipedTripId.value = trip.id || trip.planId
    } else if (dx > 50) {
      swipedTripId.value = null
    }
  }
}

function onTouchEnd(e, trip) {
  // If not moved, let the click handler work
  if (!touchMoved.value) return
  touchMoved.value = false
}

// Trip actions
function openTrip(trip) {
  if (touchMoved.value) return
  swipedTripId.value = null
  uni.navigateTo({
    url: `/pages/plan/plan?planId=${trip.id || trip.planId}`
  })
}

function confirmDelete(trip) {
  tripToDelete.value = trip
  deleteModalVisible.value = true
}

async function doDelete() {
  const trip = tripToDelete.value
  if (!trip) return
  tripToDelete.value = null
  try {
    await planAPI.deletePlan(trip.id || trip.planId)
    list.value = list.value.filter(t => (t.id || t.planId) !== (trip.id || trip.planId))
    uni.showToast({ title: '已删除', icon: 'success' })
  } catch (e) {
    uni.showToast({ title: e.message || '删除失败', icon: 'none' })
  } finally {
    deleteModalVisible.value = false
    tripToDelete.value = null
    swipedTripId.value = null
  }
}

async function cloneTrip(trip) {
  if (cloningTrip.value) return
  cloningTrip.value = true
  swipedTripId.value = null
  try {
    await planAPI.clonePlan(trip.id || trip.planId)
    await loadData(true)
    uni.showToast({ title: '已克隆到规划中', icon: 'success' })
  } catch (e) {
    uni.showToast({ title: e.message || '复制失败', icon: 'none' })
  } finally {
    cloningTrip.value = false
  }
}

function shareTrip(trip) {
  swipedTripId.value = null
  uni.navigateTo({
    url: `/pages/share/share?planId=${trip.id || trip.planId}`
  })
}

function goCreate() {
  uni.setStorageSync('create_from', 'trips')
  uni.navigateTo({ url: '/pages/create/create' })
}

// Init
onShow(() => {
  loadData(true)
  loadTabCounts()
})
</script>

<style lang="scss" scoped>
@import '@/common/global.scss';

.demo-trip-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; padding: 8px 12px; }
.demo-trip-actions button { margin: 0; min-height: 42px; padding: 0 12px; line-height: 42px; font-size: 14px; color: var(--text-link); background: var(--bg-input); }
.trips-page {
  min-height: 100vh;
  background: var(--bg-page);
  transition: all 0.3s ease;
}

// Nav Bar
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
  .nav-left { width: 80rpx; }
  .nav-title { font-size: 36rpx; font-weight: 700; color: var(--text-primary); }
  .nav-right { width: 80rpx; }
}

// Tab Bar
.tab-bar {
  display: flex;
  align-items: center;
  position: sticky;
  top: calc(var(--status-bar-height, 44px) + 72rpx);
  z-index: 99;
  background: var(--bg-glass-heavy);
  backdrop-filter: var(--blur-lg);
  -webkit-backdrop-filter: var(--blur-lg);
  padding: 0 32rpx;
  border-bottom: 1px solid var(--divider);
  transition: all 0.3s ease;
}

.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx 0;
  position: relative;
  transition: all 0.3s ease;

  .tab-text {
    font-size: 28rpx;
    color: var(--text-tertiary);
    font-weight: 500;
    transition: all 0.3s ease;
  }

  .tab-count {
    font-size: 20rpx;
    color: var(--text-tertiary);
    background: var(--bg-input);
    border-radius: 20rpx;
    padding: 2rpx 10rpx;
    margin-left: 8rpx;
    min-width: 36rpx;
    text-align: center;
    transition: all 0.3s ease;
  }

  &.active {
    .tab-text {
      color: var(--color-primary);
      font-weight: 700;
    }
    .tab-count {
      background: var(--color-primary);
      color: var(--text-inverse);
    }
  }
}

// Page Scroll
.page-scroll {
  height: calc(100vh - calc(var(--status-bar-height, 44px) + 72rpx) - 88rpx);
}

// Skeleton loading
.loading-state {
  padding: 24rpx;
  .skeleton-card {
    display: flex;
    background: var(--bg-card);
    border-radius: 20rpx;
    margin-bottom: 20rpx;
    overflow: hidden;
    .sk-photo {
      width: 200rpx;
      height: 200rpx;
      flex-shrink: 0;
    }
    .sk-body {
      flex: 1;
      padding: 24rpx;
      display: flex;
      flex-direction: column;
      gap: 16rpx;
      .sk-line {
        height: 20rpx;
        border-radius: 8rpx;
        background: var(--bg-input);
      }
      .sk-title { width: 70%; height: 28rpx; }
      .sk-date { width: 50%; }
      .sk-meta { width: 40%; }
    }
  }
}

.shimmer {
  animation: shimmer 1.5s infinite;
  background: linear-gradient(90deg, var(--bg-input) 25%, var(--bg-card) 50%, var(--bg-input) 75%);
  background-size: 200% 100%;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

// Empty State
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 48rpx 48rpx;
  text-align: center;

  .empty-illustration {
    width: 200rpx;
    height: 200rpx;
    border-radius: 100rpx;
    background: var(--bg-input);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 32rpx;
    .empty-icon {
      font-size: 80rpx;
    }
  }

  .empty-text {
    font-size: 32rpx;
    font-weight: 600;
    color: var(--text-primary);
    margin-bottom: 12rpx;
  }

  .empty-sub {
    font-size: 26rpx;
    color: var(--text-tertiary);
    margin-bottom: 40rpx;
    line-height: 1.5;
  }

  .empty-cta {
    padding: 24rpx 64rpx;
    font-size: 30rpx;
  }
}

// Trip List
.trip-list {
  padding: 20rpx 24rpx;
}

.trip-card-wrapper {
  margin-bottom: 20rpx;
  position: relative;
  overflow: hidden;
  border-radius: 20rpx;
}

.trip-swipe-container {
  position: relative;
}

// Swipe Actions
.swipe-actions {
  position: absolute;
  right: 0;
  top: 0;
  bottom: 0;
  display: flex;
  align-items: stretch;
  border-radius: 0 20rpx 20rpx 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 0;
}

.swipe-action {
  width: 120rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  pointer-events: auto;

  .action-icon { font-size: 36rpx; }
  .action-label { font-size: 20rpx; color: #fff; font-weight: 500; }
}

.action-delete { background: #FF4D4F; }
.action-clone { background: #4A90D9; }
.action-share { background: #52C41A; }

// Trip Card
.trip-card {
  display: flex;
  background: var(--bg-card);
  border-radius: 20rpx;
  overflow: hidden;
  position: relative;
  z-index: 1;
  box-shadow: var(--shadow-sm);
  transition: transform 0.25s ease;
  backdrop-filter: var(--blur-md);
  -webkit-backdrop-filter: var(--blur-md);
  border: 1px solid var(--border-light);

  &.swiped {
    transform: translateX(-360rpx);
  }
}

// Card Photo
.card-photo {
  width: 200rpx;
  height: 200rpx;
  flex-shrink: 0;
  position: relative;
  overflow: hidden;

  .photo-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .photo-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;

    .photo-emoji { font-size: 60rpx; }
  }

  .gradient-0 { background: linear-gradient(135deg, #667eea, #764ba2); }
  .gradient-1 { background: linear-gradient(135deg, #f093fb, #f5576c); }
  .gradient-2 { background: linear-gradient(135deg, #4facfe, #00f2fe); }
  .gradient-3 { background: linear-gradient(135deg, #43e97b, #38f9d7); }

  .status-badge {
    position: absolute;
    top: 12rpx;
    left: 12rpx;
    font-size: 20rpx;
    padding: 4rpx 14rpx;
    border-radius: 16rpx;
    font-weight: 500;
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
  }

  .status-planning { background: rgba(74, 144, 217, 0.85); color: #fff; }
  .status-traveled { background: rgba(82, 196, 26, 0.85); color: #fff; }
  .status-shared { background: rgba(250, 173, 20, 0.85); color: #fff; }
  .status-draft { background: rgba(142, 153, 169, 0.85); color: #fff; }
  .status-saved   { background: rgba(74, 144, 217, 0.85); color: #fff; }
}

// Card Body
.card-body {
  flex: 1;
  padding: 20rpx 16rpx 20rpx 20rpx;
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-width: 0;

  .card-header {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-bottom: 8rpx;

    .card-title {
      font-size: 30rpx;
      font-weight: 700;
      color: var(--text-primary);
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .pace-badge {
      font-size: 20rpx;
      padding: 4rpx 12rpx;
      border-radius: 16rpx;
      font-weight: 500;
      flex-shrink: 0;
    }

    .pace-relaxed   { background: rgba(82, 196, 26, 0.15); color: var(--color-success); }
    .pace-moderate  { background: rgba(74, 144, 217, 0.15); color: var(--color-primary); }
    .pace-intense   { background: rgba(250, 173, 20, 0.15); color: var(--color-warning); }
    .pace-fast      { background: rgba(255, 77, 79, 0.15); color: var(--color-danger); }
  }

  .card-dest {
    font-size: 24rpx;
    color: var(--text-secondary);
    margin-bottom: 10rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .card-meta {
    display: flex;
    align-items: center;
    gap: 20rpx;

    .meta-item {
      display: flex;
      align-items: center;
      gap: 4rpx;

      .meta-icon { font-size: 22rpx; }
      .meta-text { font-size: 22rpx; color: var(--text-tertiary); }
    }
  }

  .card-share-info {
    margin-top: 10rpx;
    display: flex;
    align-items: center;
    gap: 16rpx;

    .share-count-text {
      font-size: 22rpx;
      color: var(--color-accent);
    }
    .share-author {
      font-size: 22rpx;
      color: var(--text-tertiary);
    }
  }
}

// Card Chevron
.card-chevron {
  width: 56rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  text {
    font-size: 40rpx;
    color: var(--text-tertiary);
    font-weight: 300;
  }
}

// Load More
.load-more {
  text-align: center;
  padding: 32rpx 0;
  .load-more-text {
    font-size: 24rpx;
    color: var(--text-tertiary);
  }
}

// Delete Modal
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.modal-content {
  width: 560rpx;
  padding: 40rpx;
  border-radius: 24rpx;
  background: var(--bg-card-solid);
  margin: 0;
}

.modal-title {
  font-size: 34rpx;
  font-weight: 700;
  color: var(--text-primary);
  display: block;
  margin-bottom: 16rpx;
}

.modal-body {
  font-size: 28rpx;
  color: var(--text-secondary);
  display: block;
  margin-bottom: 32rpx;
  line-height: 1.5;
}

.modal-actions {
  display: flex;
  gap: 20rpx;
}

.modal-btn {
  flex: 1;
  padding: 20rpx 0;
  border-radius: 50rpx;
  font-size: 28rpx;
  font-weight: 600;
  border: none;
  text-align: center;
}

.cancel-btn {
  background: var(--bg-input);
  color: var(--text-secondary);
}

.confirm-btn {
  background: var(--color-danger);
  color: #fff;
}
</style>
