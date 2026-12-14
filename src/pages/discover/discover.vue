<template>
  <view class="discover-page" :class="themeClass">
    <!-- Navigation Bar -->
    <view class="nav-bar">
      <view class="nav-left"></view>
      <text class="nav-title">发现</text>
      <view class="nav-right" @click="goSearch">
        <text class="nav-icon">&#128269;</text>
      </view>
    </view>

    <scroll-view v-if="isDemo" class="demo-discover-scroll" scroll-y>
      <view class="demo-discover">
        <text class="demo-discover-title">示例目的地</text>
        <text class="demo-discover-note">这些是试用样例，不是热度榜或其他用户的行程。点城市查看景点，再挑一个加入自己的行程。</text>
        <button v-for="city in demoPreviewCities" :key="city" class="demo-city" @click="goDemoCity(city)">搜索{{ city }}景点</button>
      </view>
    </scroll-view>
    <template v-else>
    <!-- Top Tab Bar -->
    <view class="top-tabs" :class="themeClass">
      <view
        v-for="tab in topTabs"
        :key="tab.key"
        class="top-tab-item"
        :class="{ active: currentTopTab === tab.key }"
        @click="switchTopTab(tab.key)"
      >
        <text class="top-tab-text">{{ tab.label }}</text>
        <view class="top-tab-bar" v-if="currentTopTab === tab.key"></view>
      </view>
    </view>

    <scroll-view
      class="page-scroll"
      scroll-y
      enhanced
      :show-scrollbar="false"
      :refresher-enabled="true"
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="onLoadMore"
    >
      <!-- ===== Tab: 推荐 ===== -->
      <template v-if="currentTopTab === 'recommend'">
        <!-- Banner Cards -->
        <swiper
          class="banner-swiper"
          :indicator-dots="banners.length > 1"
          indicator-color="rgba(255,255,255,0.3)"
          indicator-active-color="var(--color-primary)"
          autoplay circular
          :interval="4000"
          v-if="banners.length > 0"
        >
          <swiper-item v-for="(banner, i) in banners" :key="i">
            <view class="banner-card" :class="'banner-grad-' + (i % 4)">
              <view class="banner-content">
                <text class="banner-tag" v-if="banner.tag">{{ banner.tag }}</text>
                <text class="banner-title">{{ banner.title }}</text>
                <text class="banner-desc" v-if="banner.description">{{ banner.description }}</text>
              </view>
              <text class="banner-emoji">{{ banner.emoji || '🌍' }}</text>
            </view>
          </swiper-item>
        </swiper>

        <!-- Category Quick Links -->
        <view class="category-row" v-if="categories.length > 0">
          <view
            v-for="cat in categories"
            :key="cat.id || cat.key"
            class="category-item"
            @click="goCategory(cat)"
          >
            <view class="category-icon-wrap">
              <text class="category-icon">{{ cat.emoji || '📍' }}</text>
            </view>
            <text class="category-name">{{ cat.name || cat.label }}</text>
          </view>
        </view>

        <!-- Inspiration Card -->
        <view class="inspire-card card-glass" v-if="isLoggedIn && inspiration > 0">
          <view class="inspire-left">
            <text class="inspire-num">{{ inspiration }}</text>
            <text class="inspire-label">灵感值</text>
          </view>
          <view class="inspire-right">
            <text class="inspire-tip">分享行程获得更多灵感</text>
            <text class="inspire-arrow">›</text>
          </view>
        </view>

        <!-- Trending Destinations -->
        <view class="section" v-if="trendingDestinations.length > 0">
          <view class="section-header">
            <text class="section-title">🔥 热门目的地</text>
            <text class="section-more">查看全部 ›</text>
          </view>
          <scroll-view class="trending-scroll" scroll-x enhanced :show-scrollbar="false">
            <view
              v-for="dest in trendingDestinations"
              :key="dest.id || dest.city"
              class="trending-card"
              @click="goDestination(dest)"
            >
              <view class="trending-cover">
                <image v-if="dest.image" :src="dest.image" class="trending-img" mode="aspectFill" />
                <view v-else class="trending-placeholder" :class="'grad-' + (trendingDestinations.indexOf(dest) % 4)">
                  <text class="trending-emoji">{{ dest.emoji || '🌆' }}</text>
                </view>
                <view class="trending-badge" v-if="dest.trending">
                  <text>🔥 热门</text>
                </view>
              </view>
              <view class="trending-body">
                <text class="trending-city">{{ dest.city || dest.name }}</text>
                <text class="trending-count">{{ dest.planCount || 0 }}个行程</text>
              </view>
            </view>
          </scroll-view>
        </view>

        <!-- Top Shared Itineraries -->
        <view class="section" v-if="topShared.length > 0">
          <view class="section-header">
            <text class="section-title">⭐ 精选分享</text>
            <text class="section-more" @click="switchTopTab('shared')">更多 ›</text>
          </view>
          <view
            v-for="item in topShared.slice(0, 3)"
            :key="item.id || item.planId"
            class="shared-card card"
            @click="openPlan(item)"
          >
            <view class="shared-cover">
              <image v-if="item.coverImage" :src="item.coverImage" class="shared-img" mode="aspectFill" />
              <view v-else class="shared-placeholder">
                <text class="shared-emoji">{{ item.emoji || '📋' }}</text>
              </view>
            </view>
            <view class="shared-body">
              <text class="shared-title">{{ item.title || '未命名行程' }}</text>
              <view class="shared-author-row">
                <text class="shared-author">{{ item.author || '旅行者' }}</text>
                <text class="shared-shares">❤️ {{ item.shareCount || 0 }}</text>
              </view>
              <text class="shared-budget">¥{{ item.totalBudget || '--' }}</text>
            </view>
          </view>
        </view>

        <!-- Companion Section -->
        <view class="section" v-if="companionList.length > 0 || true">
          <view class="section-header">
            <text class="section-title">🤝 正在寻找旅伴</text>
          </view>
          <view
            v-for="item in companionList"
            :key="item.id"
            class="companion-card card"
          >
            <view class="comp-header">
              <view class="comp-avatar-wrap">
                <image v-if="item.avatar" :src="item.avatar" class="comp-avatar" mode="aspectFill" />
                <view v-else class="comp-avatar-placeholder">
                  <text>👤</text>
                </view>
              </view>
              <view class="comp-info">
                <text class="comp-name">{{ item.userName || '旅行者' }}</text>
                <text class="comp-dest">📍 {{ item.destinations?.join(' · ') || item.destination || '未指定' }}</text>
              </view>
              <text class="comp-time">{{ item.postTime || item.time || '' }}</text>
            </view>
            <view class="comp-dates" v-if="item.dateRange">
              <text class="comp-date-icon">📅</text>
              <text class="comp-date-text">{{ item.dateRange.start || item.startDate }} ~ {{ item.dateRange.end || item.endDate }}</text>
            </view>
            <text class="comp-desc" v-if="item.description">{{ item.description }}</text>
            <view class="comp-footer">
              <text class="comp-tag" v-if="item.pace">{{ paceLabel(item.pace) }}</text>
              <text class="comp-tag" v-if="item.budget">¥{{ item.budget }}</text>
              <text class="comp-tag" v-if="item.companionCount">{{ item.companionCount }}人同行</text>
              <text class="comp-contact" @click.stop="contactCompanion(item)">联系TA</text>
            </view>
          </view>
        </view>
      </template>

      <!-- ===== Tab: 热门 ===== -->
      <template v-if="currentTopTab === 'trending'">
        <!-- Trending Full View -->
        <view class="section" v-if="trendingDestinations.length > 0">
          <view
            v-for="dest in trendingDestinations"
            :key="dest.id || dest.city"
            class="trending-full-card card"
            @click="goDestination(dest)"
          >
            <view class="trending-full-cover">
              <image v-if="dest.image" :src="dest.image" class="trending-full-img" mode="aspectFill" />
              <view v-else class="trending-full-placeholder">
                <text class="trending-full-emoji">{{ dest.emoji || '🌆' }}</text>
              </view>
              <view class="trending-rank" v-if="trendingDestinations.indexOf(dest) < 3">
                <text class="rank-num">{{ trendingDestinations.indexOf(dest) + 1 }}</text>
              </view>
            </view>
            <view class="trending-full-body">
              <view class="trending-full-header">
                <text class="trending-full-city">{{ dest.city || dest.name }}</text>
                <text class="trending-full-hot" v-if="dest.trending">🔥 热门趋势</text>
              </view>
              <text class="trending-full-desc" v-if="dest.description">{{ dest.description }}</text>
              <view class="trending-full-meta">
                <text>{{ dest.planCount || 0 }}个行程</text>
                <text>·</text>
                <text>{{ dest.viewCount || 0 }}次浏览</text>
                <text class="trending-full-view">查看详情 ›</text>
              </view>
            </view>
          </view>
        </view>
      </template>

      <!-- ===== Tab: 最新 ===== -->
      <template v-if="currentTopTab === 'latest'">
        <!-- Latest Shared Plans Feed -->
        <view
          v-for="item in latestFeed"
          :key="item.id || item.planId"
          class="feed-card card"
          @click="openPlan(item)"
        >
          <view class="feed-cover">
            <image v-if="item.coverImage" :src="item.coverImage" class="feed-img" mode="aspectFill" />
            <view v-else class="feed-placeholder">
              <text>{{ item.emoji || '📸' }}</text>
            </view>
          </view>
          <view class="feed-body">
            <view class="feed-header">
              <view class="feed-user">
                <view class="feed-avatar">
                  <text>👤</text>
                </view>
                <text class="feed-username">{{ item.author || '旅行者' }}</text>
              </view>
              <text class="feed-time">{{ item.createdAt || item.time || '' }}</text>
            </view>
            <text class="feed-title">{{ item.title || '精彩行程' }}</text>
            <text class="feed-meta">{{ item.destinations?.join(' · ') || '' }} | {{ item.dayCount || 0 }}天</text>
            <view class="feed-actions-row">
              <text class="feed-action">❤️ {{ item.likeCount || 0 }}</text>
              <text class="feed-action">💬 {{ item.commentCount || 0 }}</text>
              <text class="feed-action">📤 {{ item.shareCount || 0 }}</text>
            </view>
          </view>
        </view>
      </template>

      <view style="height: 120rpx;"></view>
    </scroll-view>

    <!-- Floating Action Button: Publish Companion -->
    <view class="fab" @click="showCompanionForm">
      <text class="fab-icon">+</text>
      <text class="fab-label">求同行</text>
    </view>

    <!-- Companion Publish Modal -->
    <view class="modal-overlay" v-if="companionFormVisible" @click="companionFormVisible = false">
      <view class="modal-sheet card" @click.stop>
        <view class="sheet-handle"></view>
        <text class="sheet-title">发布求同行</text>

        <view class="form-group">
          <text class="form-label">目的地</text>
          <input class="input-field" v-model="companionForm.destination" placeholder="输入目的地城市" />
        </view>

        <view class="form-group">
          <text class="form-label">出行日期</text>
          <view class="form-row">
            <input class="input-field half" v-model="companionForm.startDate" placeholder="开始日期" />
            <text class="form-sep">~</text>
            <input class="input-field half" v-model="companionForm.endDate" placeholder="结束日期" />
          </view>
        </view>

        <view class="form-group">
          <text class="form-label">预算 (元)</text>
          <input class="input-field" v-model="companionForm.budget" type="number" placeholder="人均预算" />
        </view>

        <view class="form-group">
          <text class="form-label">节奏</text>
          <view class="pace-options">
            <view
              v-for="p in paces"
              :key="p.key"
              class="pace-option"
              :class="{ selected: companionForm.pace === p.key }"
              @click="companionForm.pace = p.key"
            >
              <text>{{ p.label }}</text>
            </view>
          </view>
        </view>

        <view class="form-group">
          <text class="form-label">描述</text>
          <textarea
            class="input-field textarea"
            v-model="companionForm.description"
            placeholder="简单介绍一下你想找什么样的旅伴..."
            :maxlength="500"
          />
        </view>

        <button class="btn-primary form-submit" @click="publishCompanion">发布</button>
      </view>
    </view>
    </template>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useUserStore } from '@/store/user.js'
import { useThemeStore } from '@/store/theme.js'
import { isDemo, discoverAPI, companionAPI } from '@/utils/api.js'
import { demoPreviewCities } from '@/utils/demo-api.js'

const userStore = useUserStore()
const themeStore = useThemeStore()

const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')
const isLoggedIn = computed(() => userStore.isLoggedIn)

// Top tabs
const topTabs = [
  { key: 'recommend', label: '推荐' },
  { key: 'trending', label: '热门' },
  { key: 'latest', label: '最新' }
]
const currentTopTab = ref('recommend')

// Data
const inspiration = ref(0)
const banners = ref([])
const categories = ref([])
const trendingDestinations = ref([])
const topShared = ref([])
const companionList = ref([])
const latestFeed = ref([])
const refreshing = ref(false)
const feedPage = ref(1)
const hasMoreFeed = ref(true)

// Companion form
const companionFormVisible = ref(false)
const paces = [
  { key: 'relaxed', label: '悠闲' },
  { key: 'moderate', label: '适中' },
  { key: 'intense', label: '紧凑' },
  { key: 'fast', label: '暴走' }
]
const companionForm = ref({
  destination: '',
  startDate: '',
  endDate: '',
  budget: '',
  pace: 'moderate',
  description: ''
})

// Pace label
function paceLabel(pace) {
  const map = { relaxed: '悠闲', moderate: '适中', intense: '紧凑', fast: '暴走' }
  return map[pace] || pace || '适中'
}

// Switch top tab
function switchTopTab(key) {
  currentTopTab.value = key
  feedPage.value = 1
  loadTabData()
}

// Load data per tab
async function loadTabData(reset = true) {
  if (reset) feedPage.value = 1

  try {
    const feed = await discoverAPI.getFeed({ page: feedPage.value, size: 20 })
    if (feed) {
      if (feed.banners) banners.value = feed.banners
      if (feed.categories) categories.value = feed.categories
    }
  } catch (e) {
    console.error('Failed to load feed:', e)
  }

  try {
    const trending = await discoverAPI.getTrending()
    if (trending) trendingDestinations.value = Array.isArray(trending) ? trending : (trending.records || [])
  } catch (e) {}

  try {
    const shared = await discoverAPI.getTopShared({ page: 1, size: 10 })
    if (shared) topShared.value = Array.isArray(shared) ? shared : (shared.records || [])
  } catch (e) {}

  try {
    const companions = await companionAPI.getList({ page: 1, size: 10 })
    if (companions) companionList.value = Array.isArray(companions) ? companions : (companions.records || [])
  } catch (e) {}

  if (isLoggedIn.value) {
    try {
      const insp = await discoverAPI.getInspiration()
      inspiration.value = insp?.value || insp?.total || 0
    } catch (e) {}
  }

  await loadLatestFeed(true)
}

async function loadLatestFeed(reset = false) {
  if (reset) {
    feedPage.value = 1
    latestFeed.value = []
    hasMoreFeed.value = true
  }
  if (!hasMoreFeed.value) return

  try {
    const data = await discoverAPI.getFeed({ page: feedPage.value, size: 20 })
    const list = data?.records || data || []
    if (list.length > 0) {
      if (reset) {
        latestFeed.value = list
      } else {
        latestFeed.value.push(...list)
      }
      feedPage.value++
    }
    hasMoreFeed.value = list.length >= 20
  } catch (e) {}
}

// Pull to refresh
async function onRefresh() {
  refreshing.value = true
  await loadTabData(true)
  refreshing.value = false
}

// Load more
function onLoadMore() {
  if (currentTopTab.value === 'latest') {
    loadLatestFeed(false)
  }
}

// Actions
function goSearch() {
  uni.navigateTo({ url: '/pages/search/search' })
}

function goDemoCity(city) {
  uni.navigateTo({ url: '/pages/search/search?demoCity=' + encodeURIComponent(city) })
}

function goCategory(cat) {
  uni.showToast({ title: `探索 ${cat.name || cat.label}`, icon: 'none' })
}

function goDestination(dest) {
  uni.showToast({ title: `探索 ${dest.city || dest.name}`, icon: 'none' })
}

function openPlan(item) {
  uni.navigateTo({ url: `/pages/plan/plan?planId=${item.id || item.planId}` })
}

function contactCompanion(item) {
  uni.showToast({ title: '已发送联系请求', icon: 'success' })
}

function showCompanionForm() {
  companionFormVisible.value = true
  // Reset form
  companionForm.value = {
    destination: '',
    startDate: '',
    endDate: '',
    budget: '',
    pace: 'moderate',
    description: ''
  }
}

async function publishCompanion() {
  const form = companionForm.value
  if (!form.destination.trim()) {
    uni.showToast({ title: '请输入目的地', icon: 'none' })
    return
  }
  try {
    await companionAPI.publish({
      destination: form.destination,
      startDate: form.startDate,
      endDate: form.endDate,
      budget: form.budget ? Number(form.budget) : undefined,
      pace: form.pace,
      description: form.description
    })
    uni.showToast({ title: '发布成功', icon: 'success' })
    companionFormVisible.value = false
    // Reload
    loadTabData()
  } catch (e) {
    uni.showToast({ title: e.message || '发布失败', icon: 'none' })
  }
}

// Init
onMounted(() => {
  if (!isDemo) loadTabData()
})
</script>

<style lang="scss" scoped>
@import '@/common/global.scss';

 .demo-discover-scroll { height: calc(100vh - 122px); }
.demo-discover { max-width: 610px; margin: 18px auto; padding: 0 20px 42px; }
.demo-discover-title { display: block; color: var(--text-primary); font-size: 28px; font-weight: 750; }
.demo-discover-note { display: block; color: var(--text-secondary); font-size: 16px; line-height: 1.65; margin: 10px 0 20px; }
.demo-city { text-align: left; color: var(--text-link); background: var(--bg-card-solid); font-size: 16px; margin: 0 0 11px; line-height: 52px; border-radius: 10px; }
.discover-page {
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
  .nav-left, .nav-right { width: 80rpx; }
  .nav-title { font-size: 36rpx; font-weight: 700; color: var(--text-primary); }
  .nav-icon { font-size: 36rpx; color: var(--text-primary); padding: 8rpx; }
}

// Top Tabs
.top-tabs {
  display: flex;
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

.top-tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx 0 16rpx;
  position: relative;

  .top-tab-text {
    font-size: 28rpx;
    color: var(--text-tertiary);
    font-weight: 500;
    transition: all 0.3s ease;
  }

  .top-tab-bar {
    position: absolute;
    bottom: 0;
    width: 40rpx;
    height: 6rpx;
    border-radius: 3rpx;
    background: var(--color-primary);
  }

  &.active .top-tab-text {
    color: var(--color-primary);
    font-weight: 700;
  }
}

// Page Scroll
.page-scroll {
  height: calc(100vh - calc(var(--status-bar-height, 44px) + 72rpx) - 72rpx - 80rpx);
}

// Banner Swiper
.banner-swiper {
  margin: 20rpx 24rpx;
  height: 280rpx;
  border-radius: 20rpx;
  overflow: hidden;
}

.banner-card {
  height: 100%;
  border-radius: 20rpx;
  padding: 32rpx;
  display: flex;
  justify-content: space-between;
  overflow: hidden;
  position: relative;

  &.banner-grad-0 { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
  &.banner-grad-1 { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
  &.banner-grad-2 { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
  &.banner-grad-3 { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }

  .banner-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    .banner-tag {
      font-size: 22rpx;
      color: rgba(255,255,255,0.85);
      background: rgba(255,255,255,0.2);
      padding: 4rpx 16rpx;
      border-radius: 16rpx;
      display: inline-block;
      margin-bottom: 12rpx;
      width: fit-content;
    }
    .banner-title {
      font-size: 36rpx;
      font-weight: 800;
      color: #fff;
      display: block;
      margin-bottom: 8rpx;
      text-shadow: 0 2rpx 8rpx rgba(0,0,0,0.15);
    }
    .banner-desc {
      font-size: 24rpx;
      color: rgba(255,255,255,0.85);
      display: block;
    }
  }
  .banner-emoji {
    font-size: 100rpx;
    align-self: center;
    opacity: 0.8;
  }
}

// Category Quick Links
.category-row {
  display: flex;
  justify-content: space-around;
  padding: 24rpx 24rpx 0;
  margin-bottom: 16rpx;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;

  .category-icon-wrap {
    width: 88rpx;
    height: 88rpx;
    border-radius: 24rpx;
    background: var(--bg-input);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;
    .category-icon { font-size: 40rpx; }
  }
  .category-name {
    font-size: 22rpx;
    color: var(--text-secondary);
  }
}

// Inspiration Card
.inspire-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 8rpx 24rpx 16rpx;
  padding: 28rpx 24rpx;
  border-radius: 20rpx;
  .inspire-left {
    .inspire-num { font-size: 48rpx; font-weight: 900; color: var(--color-accent); display: block; line-height: 1.1; }
    .inspire-label { font-size: 22rpx; color: var(--text-tertiary); }
  }
  .inspire-right {
    display: flex;
    align-items: center;
    gap: 8rpx;
    .inspire-tip { font-size: 24rpx; color: var(--text-secondary); }
    .inspire-arrow { font-size: 32rpx; color: var(--text-tertiary); }
  }
}

// Section
.section {
  margin: 0 24rpx 24rpx;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
  .section-title {
    font-size: 32rpx;
    font-weight: 700;
    color: var(--text-primary);
  }
  .section-more {
    font-size: 24rpx;
    color: var(--color-primary);
  }
}

// Trending Horizontal Scroll
.trending-scroll {
  white-space: nowrap;
  padding-bottom: 8rpx;
}

.trending-card {
  display: inline-block;
  width: 240rpx;
  margin-right: 16rpx;
  border-radius: 20rpx;
  overflow: hidden;
  background: var(--bg-card);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
}

.trending-cover {
  width: 100%;
  height: 180rpx;
  position: relative;
  overflow: hidden;
  .trending-img { width: 100%; height: 100%; }
  .trending-placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    .trending-emoji { font-size: 52rpx; }
  }
  .grad-0 { background: linear-gradient(135deg, #a18cd1, #fbc2eb); }
  .grad-1 { background: linear-gradient(135deg, #ffecd2, #fcb69f); }
  .grad-2 { background: linear-gradient(135deg, #89f7fe, #66a6ff); }
  .grad-3 { background: linear-gradient(135deg, #fddb92, #d1fdff); }
  .trending-badge {
    position: absolute;
    top: 8rpx;
    left: 8rpx;
    background: rgba(255,77,79,0.85);
    color: #fff;
    font-size: 18rpx;
    padding: 2rpx 10rpx;
    border-radius: 10rpx;
  }
}

.trending-body {
  padding: 16rpx;
  .trending-city { font-size: 26rpx; font-weight: 600; color: var(--text-primary); display: block; margin-bottom: 4rpx; }
  .trending-count { font-size: 22rpx; color: var(--text-tertiary); }
}

// Shared Cards
.shared-card {
  display: flex;
  margin: 0 0 16rpx 0;
  overflow: hidden;
  .shared-cover {
    width: 160rpx;
    height: 160rpx;
    border-radius: 12rpx;
    overflow: hidden;
    background: var(--bg-input);
    flex-shrink: 0;
    .shared-img { width: 100%; height: 100%; }
    .shared-placeholder {
      width: 100%; height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--btn-gradient);
      .shared-emoji { font-size: 48rpx; }
    }
  }
  .shared-body {
    flex: 1;
    padding: 12rpx 16rpx;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    .shared-title {
      font-size: 28rpx;
      font-weight: 600;
      color: var(--text-primary);
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
    }
    .shared-author-row {
      display: flex;
      align-items: center;
      gap: 16rpx;
      .shared-author { font-size: 22rpx; color: var(--text-tertiary); }
      .shared-shares { font-size: 22rpx; color: var(--color-accent); }
    }
    .shared-budget {
      font-size: 28rpx;
      font-weight: 700;
      color: var(--color-danger);
    }
  }
}

// Companion Cards
.companion-card {
  margin: 0 0 16rpx 0;
  .comp-header {
    display: flex;
    align-items: center;
    margin-bottom: 12rpx;
    .comp-avatar-wrap {
      width: 72rpx; height: 72rpx;
      border-radius: 50%;
      overflow: hidden;
      margin-right: 12rpx;
      .comp-avatar { width: 100%; height: 100%; }
      .comp-avatar-placeholder {
        width: 100%; height: 100%;
        background: var(--bg-input);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 32rpx;
      }
    }
    .comp-info {
      flex: 1;
      .comp-name { font-size: 28rpx; font-weight: 600; color: var(--text-primary); display: block; }
      .comp-dest { font-size: 22rpx; color: var(--text-tertiary); }
    }
    .comp-time { font-size: 20rpx; color: var(--text-tertiary); }
  }
  .comp-dates {
    display: flex;
    align-items: center;
    gap: 8rpx;
    margin-bottom: 10rpx;
    .comp-date-icon { font-size: 22rpx; }
    .comp-date-text { font-size: 24rpx; color: var(--text-secondary); }
  }
  .comp-desc { font-size: 24rpx; color: var(--text-secondary); display: block; margin-bottom: 12rpx; line-height: 1.5; }
  .comp-footer {
    display: flex;
    align-items: center;
    gap: 8rpx;
    flex-wrap: wrap;
    .comp-tag {
      font-size: 20rpx;
      padding: 4rpx 12rpx;
      border-radius: 10rpx;
      background: var(--bg-input);
      color: var(--text-secondary);
    }
    .comp-contact {
      margin-left: auto;
      font-size: 24rpx;
      color: var(--color-primary);
      font-weight: 600;
      padding: 6rpx 16rpx;
    }
  }
}

// Trending Full Cards
.trending-full-card {
  margin: 0 0 16rpx 0;
  overflow: hidden;
  .trending-full-cover {
    width: 100%;
    height: 280rpx;
    position: relative;
    border-radius: 16rpx;
    overflow: hidden;
    margin-bottom: 16rpx;
    .trending-full-img { width: 100%; height: 100%; }
    .trending-full-placeholder {
      width: 100%; height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #667eea, #764ba2);
      .trending-full-emoji { font-size: 72rpx; }
    }
    .trending-rank {
      position: absolute;
      top: 16rpx;
      right: 16rpx;
      width: 48rpx;
      height: 48rpx;
      border-radius: 50%;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      backdrop-filter: blur(8px);
      .rank-num { font-size: 28rpx; font-weight: 800; color: #FFD700; }
    }
  }
  .trending-full-body {
    .trending-full-header {
      display: flex;
      align-items: center;
      gap: 12rpx;
      margin-bottom: 8rpx;
      .trending-full-city { font-size: 32rpx; font-weight: 700; color: var(--text-primary); }
      .trending-full-hot { font-size: 22rpx; color: var(--color-accent); }
    }
    .trending-full-desc { font-size: 24rpx; color: var(--text-secondary); display: block; margin-bottom: 12rpx; }
    .trending-full-meta {
      display: flex;
      align-items: center;
      gap: 8rpx;
      font-size: 22rpx;
      color: var(--text-tertiary);
      .trending-full-view { color: var(--color-primary); margin-left: auto; }
    }
  }
}

// Feed Cards (Latest tab)
.feed-card {
  margin: 0 24rpx 16rpx;
  .feed-cover {
    width: 100%;
    height: 360rpx;
    border-radius: 16rpx;
    overflow: hidden;
    margin-bottom: 16rpx;
    .feed-img { width: 100%; height: 100%; }
    .feed-placeholder {
      width: 100%; height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--btn-gradient);
      font-size: 64rpx;
    }
  }
  .feed-body {
    .feed-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12rpx;
      .feed-user {
        display: flex;
        align-items: center;
        gap: 10rpx;
        .feed-avatar {
          width: 48rpx; height: 48rpx;
          border-radius: 50%;
          background: var(--bg-input);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24rpx;
        }
        .feed-username { font-size: 24rpx; color: var(--text-secondary); font-weight: 500; }
      }
      .feed-time { font-size: 22rpx; color: var(--text-tertiary); }
    }
    .feed-title {
      font-size: 30rpx;
      font-weight: 600;
      color: var(--text-primary);
      display: block;
      margin-bottom: 8rpx;
    }
    .feed-meta {
      font-size: 24rpx;
      color: var(--text-tertiary);
      display: block;
      margin-bottom: 14rpx;
    }
    .feed-actions-row {
      display: flex;
      gap: 28rpx;
      .feed-action { font-size: 24rpx; color: var(--text-tertiary); }
    }
  }
}

// FAB
.fab {
  position: fixed;
  right: 32rpx;
  bottom: 140rpx;
  width: 112rpx;
  height: 112rpx;
  border-radius: 56rpx;
  background: var(--btn-gradient);
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 200;
  transition: all 0.3s ease;

  .fab-icon {
    font-size: 40rpx;
    color: #fff;
    font-weight: 300;
    line-height: 1;
  }
  .fab-label {
    font-size: 18rpx;
    color: #fff;
    font-weight: 500;
  }
}

// Modal Overlay
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  z-index: 999;
  display: flex;
  align-items: flex-end;
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
}

.modal-sheet {
  width: 100%;
  border-radius: 32rpx 32rpx 0 0;
  padding: 0 32rpx 48rpx;
  max-height: 80vh;
  overflow-y: auto;
  background: var(--bg-card-solid);
  margin: 0;
}

.sheet-handle {
  width: 64rpx;
  height: 6rpx;
  background: var(--divider);
  border-radius: 3rpx;
  margin: 16rpx auto 24rpx;
}

.sheet-title {
  font-size: 34rpx;
  font-weight: 700;
  color: var(--text-primary);
  display: block;
  margin-bottom: 32rpx;
  text-align: center;
}

.form-group {
  margin-bottom: 24rpx;
}

.form-label {
  font-size: 26rpx;
  color: var(--text-secondary);
  font-weight: 500;
  display: block;
  margin-bottom: 12rpx;
}

.form-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.input-field {
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  color: var(--text-primary);
  font-size: 28rpx;
  width: 100%;
  transition: all 0.3s ease;
}

.input-field.half {
  flex: 1;
}

.form-sep {
  font-size: 24rpx;
  color: var(--text-tertiary);
}

.textarea {
  min-height: 160rpx;
  padding: 20rpx;
}

.pace-options {
  display: flex;
  gap: 12rpx;
}

.pace-option {
  flex: 1;
  padding: 16rpx 0;
  text-align: center;
  border-radius: 16rpx;
  background: var(--bg-input);
  border: 2rpx solid transparent;
  font-size: 26rpx;
  color: var(--text-secondary);
  transition: all 0.2s ease;

  &.selected {
    border-color: var(--color-primary);
    background: rgba(74, 144, 217, 0.1);
    color: var(--color-primary);
    font-weight: 600;
  }
}

.form-submit {
  width: 100%;
  margin-top: 16rpx;
}
</style>
