<template>
  <view class="discover-page" :class="themeClass">
    <view class="nav-bar">
      <view class="nav-left"></view>
      <text class="nav-title">发现</text>
      <view class="nav-right">
        <text class="nav-icon">&#128269;</text>
      </view>
    </view>

    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false" @scrolltolower="loadMore">
      <!-- 灵感值卡片 -->
      <view class="inspire-card card-glass" v-if="isLoggedIn">
        <view class="inspire-left">
          <text class="inspire-num">{{ inspiration }}</text>
          <text class="inspire-label">灵感值</text>
        </view>
        <view class="inspire-right">
          <text class="inspire-tip">分享行程获得更多</text>
        </view>
      </view>

      <!-- 推荐行程 -->
      <view class="section">
        <text class="section-title">热门推荐</text>
        <view class="rec-grid">
          <view v-for="rec in recommendations" :key="rec.id" class="rec-card card">
            <view class="rec-cover">
              <text class="rec-emoji">&#127758;</text>
              <text class="rec-badge" v-if="rec.inspiration">{{ rec.inspiration }} 灵感</text>
            </view>
            <view class="rec-body">
              <text class="rec-title">{{ rec.title }}</text>
              <text class="rec-meta">{{ rec.destinations?.join(' · ') || '' }} | {{ rec.dayCount || '?' }}天</text>
              <text class="rec-budget">&yen;{{ rec.totalBudget || '--' }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 旅行灵感 -->
      <view class="section">
        <text class="section-title">旅行灵感</text>
        <view class="insight-list">
          <view v-for="item in insights" :key="item.id" class="insight-item card">
            <view class="insight-img">
              <text class="insight-emoji">{{ item.emoji }}</text>
            </view>
            <view class="insight-content">
              <text class="insight-title">{{ item.title }}</text>
              <text class="insight-desc">{{ item.description }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- 求同行 -->
      <view class="section">
        <text class="section-title">求同行</text>
        <view v-if="companionList.length === 0" class="empty-hint">
          <text>暂无招募信息</text>
        </view>
        <view v-for="item in companionList" :key="item.id" class="companion-card card">
          <view class="comp-header">
            <text class="comp-avatar">&#128100;</text>
            <view class="comp-info">
              <text class="comp-name">{{ item.userName || '旅行者' }}</text>
              <text class="comp-dest">目的地：{{ item.destinations?.join(' · ') || '-' }}</text>
            </view>
            <text class="comp-time">{{ item.postTime || '' }}</text>
          </view>
          <text class="comp-desc" v-if="item.description">{{ item.description }}</text>
          <view class="comp-footer">
            <text class="comp-tag">{{ item.pace || '适中' }}</text>
            <text class="comp-tag" v-if="item.budget">&yen;{{ item.budget }}</text>
            <text class="comp-contact">联系TA</text>
          </view>
        </view>
      </view>

      <view style="height: 60rpx;"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user.js'
import { useThemeStore } from '@/store/theme.js'
import { discoverAPI } from '@/utils/api.js'

const userStore = useUserStore()
const themeStore = useThemeStore()
const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')
const isLoggedIn = computed(() => userStore.isLoggedIn)

const inspiration = ref(0)
const recommendations = ref([])
const insights = ref([])
const companionList = ref([])
const page = ref(1)

onMounted(async () => {
  if (isLoggedIn.value) {
    try {
      const insp = await discoverAPI.getInspiration()
      inspiration.value = insp?.value || 0
    } catch (e) {}
  }
  await loadRecommendations()
})

async function loadRecommendations() {
  try {
    const data = await discoverAPI.getRecommendations({ page: page.value, size: 10 })
    const list = data?.records || data || []
    if (page.value === 1) {
      recommendations.value = list
    } else {
      recommendations.value.push(...list)
    }
    page.value++
  } catch (e) {}
}

function loadMore() {
  loadRecommendations()
}
</script>

<style lang="scss" scoped>
.discover-page {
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
  .nav-left, .nav-right { width: 60rpx; }
}
.page-scroll { height: calc(100vh - 88px - env(safe-area-inset-top)); }

.inspire-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 24rpx;
  padding: 32rpx 24rpx;
  border-radius: 24rpx;
  .inspire-left {
    .inspire-num { font-size: 52rpx; font-weight: 900; color: var(--color-accent); display: block; }
    .inspire-label { font-size: 24rpx; color: var(--text-tertiary); }
  }
  .inspire-right .inspire-tip { font-size: 24rpx; color: var(--text-secondary); }
}

.section {
  margin: 0 24rpx 24rpx;
  .section-title {
    font-size: 30rpx;
    font-weight: 600;
    color: var(--text-primary);
    display: block;
    margin-bottom: 16rpx;
  }
}

.rec-grid {
  .rec-card {
    margin: 0 0 16rpx 0;
    padding: 0;
    overflow: hidden;
    display: flex;
    .rec-cover {
      width: 200rpx;
      height: 200rpx;
      background: var(--btn-gradient);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      position: relative;
      .rec-emoji { font-size: 56rpx; }
      .rec-badge {
        position: absolute;
        bottom: 8rpx;
        font-size: 20rpx;
        color: #fff;
        background: rgba(0,0,0,0.3);
        padding: 4rpx 12rpx;
        border-radius: 10rpx;
      }
    }
    .rec-body {
      flex: 1;
      padding: 24rpx;
      .rec-title { font-size: 28rpx; font-weight: 600; color: var(--text-primary); display: block; margin-bottom: 8rpx; }
      .rec-meta { font-size: 22rpx; color: var(--text-tertiary); display: block; margin-bottom: 4rpx; }
      .rec-budget { font-size: 28rpx; font-weight: 700; color: var(--color-danger); }
    }
  }
}

.insight-list {
  .insight-item {
    display: flex;
    margin-bottom: 16rpx;
    padding: 20rpx;
    .insight-img {
      width: 120rpx; height: 120rpx;
      border-radius: 16rpx;
      background: var(--bg-input);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 20rpx;
      .insight-emoji { font-size: 48rpx; }
    }
    .insight-content {
      flex: 1;
      .insight-title { font-size: 28rpx; font-weight: 600; color: var(--text-primary); display: block; margin-bottom: 8rpx; }
      .insight-desc { font-size: 24rpx; color: var(--text-secondary); line-height: 1.5; }
    }
  }
}

.companion-card {
  margin: 0 0 16rpx 0;
  .comp-header {
    display: flex;
    align-items: center;
    margin-bottom: 12rpx;
    .comp-avatar {
      width: 64rpx; height: 64rpx;
      border-radius: 50%;
      background: var(--bg-input);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28rpx;
      margin-right: 12rpx;
    }
    .comp-info {
      flex: 1;
      .comp-name { font-size: 28rpx; font-weight: 500; color: var(--text-primary); display: block; }
      .comp-dest { font-size: 22rpx; color: var(--text-tertiary); }
    }
    .comp-time { font-size: 22rpx; color: var(--text-tertiary); }
  }
  .comp-desc { font-size: 24rpx; color: var(--text-secondary); margin-bottom: 12rpx; display: block; }
  .comp-footer {
    display: flex;
    align-items: center;
    gap: 8rpx;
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
      font-weight: 500;
    }
  }
}

.empty-hint {
  text-align: center;
  padding: 40rpx;
  color: var(--text-tertiary);
  font-size: 24rpx;
}
</style>
