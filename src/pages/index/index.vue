<template>
  <view class="index-page" :class="themeClass">
    <!-- Top Bar: Logo + Search -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 12 + 'rpx' }">
      <text class="nav-logo">途划 TravelChart</text>
      <view class="search-bar" @click="onSearchTap">
        <text class="search-icon">🔍</text>
        <text class="search-placeholder">搜索目的地...</text>
      </view>
    </view>

    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false">
      <view class="trial-card" v-if="isDemo">
        <text class="trial-kicker">无需登录 · H5 试用</text>
        <text class="trial-title">从一个目的地开始</text>
        <text class="trial-desc">用青岛、杭州、成都的示例景点，探索并保存 1 到 3 天的行程。行程只保存在当前浏览器，不会上传。</text>
        <view class="trial-actions">
          <button class="trial-primary" @click="openCreate">创建行程</button>
          <button class="trial-secondary" @click="onSearchTap">搜索示例景点</button>
        </view>
        <view class="trial-cities">
          <button v-for="city in demoPreviewCities" :key="city" @click="onBannerTap({cityName: city})">{{ city }}</button>
        </view>
        <text class="trial-note">示例路线不含实时天气、交通或报价。</text>
      </view>
      <!-- Banner Carousel -->
      <view class="banner-section" v-if="banners.length > 0">
        <swiper class="banner-swiper" :autoplay="true" :interval="4000" :duration="500" circular indicator-dots>
          <swiper-item v-for="banner in banners" :key="banner.id" @click="onBannerTap(banner)">
            <view class="banner-slide">
              <image class="banner-image" :src="banner.imageUrl" mode="aspectFill" />
              <view class="banner-overlay">
                <text class="banner-title">{{ banner.title }}</text>
                <text class="banner-subtitle">{{ banner.subtitle }}</text>
              </view>
            </view>
          </swiper-item>
        </swiper>
      </view>

      <!-- Category Grid -->
      <view class="section" v-if="categories.length > 0">
        <view class="section-header">
          <text class="section-title">探索主题</text>
        </view>
        <view class="category-grid">
          <view v-for="cat in categories" :key="cat.id" class="category-item" @click="onCategoryTap(cat)">
            <view class="category-icon">
              <text>{{ getCategoryIcon(cat.id) }}</text>
            </view>
            <text class="category-name">{{ cat.name }}</text>
          </view>
        </view>
      </view>

      <!-- Hot Recommendations -->
      <view class="section" v-if="recommends.length > 0">
        <view class="section-header">
          <text class="section-title">热门推荐</text>
          <text class="section-more" @click="onMoreTap">更多</text>
        </view>
        <view class="recommend-list">
          <view v-for="item in recommends" :key="item.id" class="recommend-card" @click="onRecommendTap(item)">
            <image class="card-image" :src="item.imageUrl" mode="aspectFill" />
            <view class="card-info">
              <view class="card-title-row">
                <text class="card-name">{{ item.name }}</text>
                <view class="card-rating">
                  <text class="rating-star">★</text>
                  <text class="rating-value">{{ item.rating }}</text>
                </view>
              </view>
              <text class="card-city">{{ item.city }}</text>
              <view class="card-footer">
                <view class="card-tags">
                  <text v-for="tag in item.tags" :key="tag" class="tag">{{ tag }}</text>
                </view>
                <text class="card-price">{{ item.price }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="safe-bottom" style="height: 140rpx;"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useThemeStore } from '@/store/theme.js'
import { useUserStore } from '@/store/user.js'
import { homeAPI, isDemo } from '@/utils/api.js'
import { demoPreviewCities } from '@/utils/demo-api.js'

const themeStore = useThemeStore()
const userStore = useUserStore()

const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')
const statusBarHeight = ref(44)

const banners = ref([])
const categories = ref([])
const recommends = ref([])

const categoryIcons = {
  1: '🏖️', 2: '🧒', 3: '🍜', 4: '🏮', 5: '🏔️', 6: '🏛️'
}
function getCategoryIcon(id) {
  return categoryIcons[id] || '🎯'
}

onMounted(async () => {
  const systemInfo = uni.getSystemInfoSync()
  statusBarHeight.value = systemInfo.statusBarHeight || 44

  if (isDemo) return

  if (!userStore.isLoggedIn) {
    const token = uni.getStorageSync('travelchart_access_token')
    if (!token) {
      uni.redirectTo({ url: '/pages/login/login' })
      return
    }
  }

  try {
    const [bannerRes, catRes, recRes] = await Promise.all([
      homeAPI.getBanners(),
      homeAPI.getCategories(),
      homeAPI.getRecommends()
    ])
    banners.value = bannerRes.banners || []
    categories.value = catRes.categories || []
    recommends.value = recRes.recommends || []
  } catch (e) {
    console.error('Failed to load home data:', e)
  }
})

function openCreate() {
  uni.navigateTo({ url: '/pages/create/create' })
}
function onSearchTap() {
  uni.navigateTo({ url: '/pages/search/search' })
}
function onBannerTap(banner) {
  if (banner.cityName) {
    uni.navigateTo({ url: '/pages/create/create?destination=' + encodeURIComponent(banner.cityName) })
  } else {
    uni.navigateTo({ url: '/pages/create/create' })
  }
}
function onCategoryTap(cat) {
  // Map category to a destination or theme for pre-fill
  const categoryMap = {
    1: { destination: '三亚', theme: '' },        // 海岛度假
    2: { destination: '', theme: '亲子乐园' },       // 亲子
    3: { destination: '成都', theme: '美食之旅' },    // 美食
    4: { destination: '西安', theme: '历史人文' },    // 古镇人文
    5: { destination: '大理', theme: '户外探险' },    // 户外
    6: { destination: '北京', theme: '历史人文' }     // 博物馆
  }
  const mapping = categoryMap[cat.id]
  if (mapping) {
    const params = []
    if (mapping.destination) params.push('destination=' + encodeURIComponent(mapping.destination))
    if (mapping.theme) params.push('theme=' + encodeURIComponent(mapping.theme))
    uni.navigateTo({ url: '/pages/create/create?' + params.join('&') })
  } else {
    uni.navigateTo({ url: '/pages/create/create' })
  }
}
function onRecommendTap(item) {
  if (item.city) {
    uni.navigateTo({ url: '/pages/create/create?destination=' + encodeURIComponent(item.city) })
  } else if (item.name) {
    uni.navigateTo({ url: '/pages/create/create?destination=' + encodeURIComponent(item.name) })
  } else {
    uni.navigateTo({ url: '/pages/create/create' })
  }
}
function onMoreTap() {
  uni.navigateTo({ url: '/pages/create/create' })
}
</script>

<style lang="scss" scoped>
.trial-card {
  width: calc(100% - 40px); max-width: 630px; margin: 18px auto;
  padding: clamp(22px, 6vw, 52px); box-sizing: border-box; border-radius: 26px;
  background: radial-gradient(at 95% 5%, #286665, transparent 62%), #153b43;
  color: #faf9ee; box-shadow: 0 12px 25px #17384022;
}
.trial-kicker { color: #d9eea9; font-size: 14px; font-weight: 700; }
.trial-title { display: block; margin: 16px 0 8px; font-size: clamp(28px, 6vw, 48px); font-weight: 800; line-height: 1.1; }
.trial-desc { display: block; max-width: 390px; font-size: 16px; line-height: 1.65; }
.trial-actions, .trial-cities { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 19px; }
.trial-actions button, .trial-cities button { margin: 0; font-size: 15px; font-weight: 700; padding: 0 15px; line-height: 42px; border-radius: 10px; }
.trial-primary { background: #d9eea9; color: #18353b; }
.trial-secondary, .trial-cities button { background: #ffffff16; color: #fff; border: 1px solid #ffffff50; }
.trial-note { display: block; margin-top: 19px; font-size: 14px; color: #dfebe6; }

.index-page {
  min-height: 100vh;
  background: var(--bg-page);
  transition: all 0.3s ease;
}

.nav-bar {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 16rpx 32rpx 20rpx;
  background: var(--bg-glass-heavy);
  backdrop-filter: var(--blur-lg);
  -webkit-backdrop-filter: var(--blur-lg);
  position: sticky;
  top: 0;
  z-index: 100;
  .nav-logo {
    font-size: 32rpx;
    font-weight: 700;
    color: var(--text-primary);
    white-space: nowrap;
  }
  .search-bar {
    flex: 1;
    display: flex;
    align-items: center;
    height: 64rpx;
    padding: 0 20rpx;
    background: var(--bg-input);
    border-radius: 32rpx;
    .search-icon {
      font-size: 26rpx;
      margin-right: 10rpx;
    }
    .search-placeholder {
      font-size: 26rpx;
      color: var(--text-tertiary);
    }
  }
}

.page-scroll {
  height: calc(100vh - 120rpx - env(safe-area-inset-top));
}

.banner-section {
  padding: 16rpx 24rpx 0;
  .banner-swiper {
    width: 100%;
    height: 340rpx;
    border-radius: 20rpx;
    overflow: hidden;
  }
  .banner-slide {
    position: relative;
    width: 100%;
    height: 100%;
    .banner-image {
      width: 100%;
      height: 100%;
    }
    .banner-overlay {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      padding: 40rpx 24rpx 24rpx;
      background: linear-gradient(transparent, rgba(0,0,0,0.6));
      .banner-title {
        display: block;
        font-size: 32rpx;
        font-weight: 700;
        color: #fff;
        margin-bottom: 4rpx;
      }
      .banner-subtitle {
        display: block;
        font-size: 24rpx;
        color: rgba(255,255,255,0.85);
      }
    }
  }
}

.section {
  padding: 32rpx 24rpx 16rpx;
  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20rpx;
    .section-title {
      font-size: 32rpx;
      font-weight: 700;
      color: var(--text-primary);
    }
    .section-more {
      font-size: 26rpx;
      color: var(--color-primary);
    }
  }
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  .category-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 28rpx 16rpx;
    background: var(--bg-card);
    border-radius: 20rpx;
    .category-icon {
      font-size: 48rpx;
      margin-bottom: 12rpx;
    }
    .category-name {
      font-size: 26rpx;
      color: var(--text-primary);
      font-weight: 500;
    }
  }
}

.recommend-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
  .recommend-card {
    display: flex;
    background: var(--bg-card);
    border-radius: 20rpx;
    overflow: hidden;
    .card-image {
      width: 220rpx;
      height: 160rpx;
      flex-shrink: 0;
    }
    .card-info {
      flex: 1;
      padding: 16rpx 20rpx;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      .card-title-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        .card-name {
          font-size: 30rpx;
          font-weight: 700;
          color: var(--text-primary);
        }
        .card-rating {
          display: flex;
          align-items: center;
          gap: 4rpx;
          .rating-star {
            color: #FF9500;
            font-size: 24rpx;
          }
          .rating-value {
            font-size: 26rpx;
            font-weight: 600;
            color: #FF9500;
          }
        }
      }
      .card-city {
        font-size: 24rpx;
        color: var(--text-tertiary);
      }
      .card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        .card-tags {
          display: flex;
          gap: 8rpx;
          .tag {
            font-size: 20rpx;
            color: var(--color-primary);
            background: var(--bg-input);
            padding: 4rpx 12rpx;
            border-radius: 8rpx;
          }
        }
        .card-price {
          font-size: 26rpx;
          font-weight: 600;
          color: var(--color-primary);
        }
      }
    }
  }
}
</style>
