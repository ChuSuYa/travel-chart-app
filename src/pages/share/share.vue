<template>
  <view class="share-page" :class="themeClass">
    <!-- Navigation Bar -->
    <view class="nav-bar">
      <text class="nav-back" @click="goBack">&#8592; 返回</text>
      <text class="nav-title">分享行程</text>
      <view class="nav-right"></view>
    </view>

    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false">
      <!-- Loading Skeleton -->
      <view v-if="loading" class="loading-section">
        <view class="sk-card">
          <view class="sk-cover shimmer"></view>
          <view class="sk-body">
            <view class="sk-line sk-line-lg shimmer"></view>
            <view class="sk-line sk-line-md shimmer"></view>
            <view class="sk-line sk-line-sm shimmer"></view>
            <view class="sk-line sk-line-xs shimmer"></view>
          </view>
        </view>
        <view class="sk-section">
          <view class="sk-line sk-line-md shimmer"></view>
          <view class="sk-tag-row">
            <view class="sk-tag shimmer" v-for="i in 3" :key="i"></view>
          </view>
        </view>
        <view class="sk-section">
          <view class="sk-line sk-line-md shimmer"></view>
          <view class="sk-qr shimmer"></view>
        </view>
      </view>

      <!-- Generated Share Card -->
      <view class="share-content" v-else-if="shareCard">
        <!-- Template Selector -->
        <view class="template-selector">
          <scroll-view class="template-scroll" scroll-x enhanced :show-scrollbar="false">
            <view
              v-for="tpl in templates"
              :key="tpl.key"
              class="template-item"
              :class="{ active: currentTemplate === tpl.key }"
              @click="switchTemplate(tpl.key)"
            >
              <view class="template-preview" :class="'preview-' + tpl.key">
                <text class="template-preview-icon">{{ tpl.previewIcon }}</text>
              </view>
              <text class="template-name">{{ tpl.name }}</text>
              <text class="template-size">{{ tpl.size }}</text>
            </view>
          </scroll-view>
        </view>

        <!-- Share Card Preview -->
        <view class="share-card-preview" :class="'card-mode-' + currentTemplate">
          <!-- Mode: 长图 (Long Image) -->
          <template v-if="currentTemplate === 'long-image'">
            <view class="card-long">
              <!-- Cover -->
              <view class="card-cover-full">
                <image v-if="shareCard.coverImage" :src="shareCard.coverImage" class="cover-full-img" mode="aspectFill" />
                <view v-else class="cover-full-placeholder">
                  <text class="cover-full-emoji">{{ shareCard.destinationEmoji || '🌍' }}</text>
                </view>
                <view class="cover-overlay">
                  <text class="cover-title-lg">{{ shareCard.title || '我的旅行' }}</text>
                  <text class="cover-subtitle">{{ shareCard.destinations?.join(' · ') || '' }}</text>
                </view>
              </view>

              <!-- Body -->
              <view class="card-section">
                <view class="info-row">
                  <view class="info-item">
                    <text class="info-icon">📅</text>
                    <text class="info-text">{{ shareCard.dateRange?.start }} ~ {{ shareCard.dateRange?.end }}</text>
                  </view>
                  <view class="info-item">
                    <text class="info-icon">💰</text>
                    <text class="info-text">¥{{ shareCard.totalBudget || 0 }}</text>
                  </view>
                  <view class="info-item">
                    <text class="info-icon">🚶</text>
                    <text class="info-text">{{ paceLabel(shareCard.pace) }}</text>
                  </view>
                </view>
              </view>

              <!-- Highlights -->
              <view class="card-section" v-if="shareCard.highlights?.length">
                <text class="section-label">✨ 行程亮点</text>
                <view class="highlight-list">
                  <view v-for="(h, i) in shareCard.highlights.slice(0, 5)" :key="i" class="highlight-item">
                    <text class="hl-num">{{ i + 1 }}</text>
                    <text class="hl-text">{{ h }}</text>
                  </view>
                </view>
              </view>

              <!-- Budget Summary -->
              <view class="card-section" v-if="shareCard.budgetBreakdown">
                <text class="section-label">💸 预算概览</text>
                <view class="budget-chips">
                  <view v-for="(val, key) in shareCard.budgetBreakdown" :key="key" class="budget-chip">
                    <text class="bc-label">{{ budgetLabel(key) }}</text>
                    <text class="bc-value">¥{{ val }}</text>
                  </view>
                </view>
              </view>

              <!-- Weather -->
              <view class="card-section" v-if="shareCard.weather">
                <text class="section-label">🌤 天气概况</text>
                <view class="weather-bar">
                  <text class="weather-icon-lg">{{ shareCard.weather.icon || '⛅' }}</text>
                  <view class="weather-text">
                    <text class="weather-temp-lg">{{ shareCard.weather.tempRange || '--' }}</text>
                    <text class="weather-cond">{{ shareCard.weather.condition || '' }}</text>
                  </view>
                </view>
              </view>

              <!-- QR -->
              <view class="card-section qr-section">
                <view class="qr-box">
                  <text class="qr-placeholder">[QR]</text>
                </view>
                <text class="qr-tip">扫码查看完整行程攻略</text>
              </view>

              <!-- Branding -->
              <view class="card-footer">
                <text class="brand-name">途划 TravelChart</text>
                <text class="brand-slogan">你的AI旅行规划师</text>
              </view>
            </view>
          </template>

          <!-- Mode: 短视频 (Short Video proportion) -->
          <template v-if="currentTemplate === 'short-video'">
            <view class="card-video">
              <view class="video-cover">
                <image v-if="shareCard.coverImage" :src="shareCard.coverImage" class="video-img" mode="aspectFill" />
                <view v-else class="video-placeholder">
                  <text class="video-emoji">{{ shareCard.destinationEmoji || '🎬' }}</text>
                </view>
                <view class="video-play-btn">
                  <text class="play-icon">▶</text>
                </view>
                <view class="video-overlay-bottom">
                  <text class="video-title-overlay">{{ shareCard.title || '我的旅行' }}</text>
                  <text class="video-sub-overlay">{{ shareCard.destinations?.join(' · ') || '' }}</text>
                </view>
              </view>
              <view class="video-tags">
                <text class="video-tag" v-for="(h, i) in (shareCard.highlights || []).slice(0, 3)" :key="i">#{{ h }}</text>
                <text class="video-tag">#途划旅行</text>
              </view>
            </view>
          </template>

          <!-- Mode: 小红书笔记 -->
          <template v-if="currentTemplate === 'xiaohongshu'">
            <view class="card-xhs">
              <!-- Photo Grid -->
              <view class="xhs-photos">
                <view class="xhs-main-photo">
                  <image v-if="shareCard.coverImage" :src="shareCard.coverImage" class="xhs-img" mode="aspectFill" />
                  <view v-else class="xhs-placeholder">
                    <text>{{ shareCard.destinationEmoji || '📸' }}</text>
                  </view>
                </view>
                <view class="xhs-sub-photos">
                  <view class="xhs-sub-photo" v-for="i in 2" :key="i">
                    <view class="xhs-sub-placeholder">
                      <text>📷</text>
                    </view>
                  </view>
                </view>
              </view>

              <!-- Title -->
              <text class="xhs-title">{{ shareCard.title || '我的旅行攻略' }}</text>

              <!-- User info bar -->
              <view class="xhs-user-bar">
                <view class="xhs-avatar">
                  <text>👤</text>
                </view>
                <text class="xhs-username">旅行者</text>
                <text class="xhs-follow">+关注</text>
              </view>

              <!-- Content -->
              <text class="xhs-body">
                📍 目的地：{{ shareCard.destinations?.join(' · ') || '未知' }}\n
                📅 时间：{{ shareCard.dateRange?.start }} - {{ shareCard.dateRange?.end }}\n
                💰 预算：¥{{ shareCard.totalBudget || 0 }}\n\n
                ✨ 亮点：\n
                <template v-for="(h, i) in (shareCard.highlights || [])" :key="i">
                  {{ i + 1 }}. {{ h }}\n
                </template>
              </text>

              <!-- Tags -->
              <view class="xhs-tags">
                <text class="xhs-tag" v-for="tag in xhsTags" :key="tag">#{{ tag }}</text>
              </view>
            </view>
          </template>

          <!-- Mode: Instagram Story (9:16) -->
          <template v-if="currentTemplate === 'instagram'">
            <view class="card-ig">
              <image v-if="shareCard.coverImage" :src="shareCard.coverImage" class="ig-img" mode="aspectFill" />
              <view v-else class="ig-placeholder">
                <text class="ig-emoji">{{ shareCard.destinationEmoji || '📱' }}</text>
              </view>
              <view class="ig-gradient"></view>
              <view class="ig-top-bar">
                <text class="ig-username-text">travelchart_ai</text>
                <text class="ig-more">···</text>
              </view>
              <view class="ig-bottom">
                <text class="ig-location">{{ shareCard.destinations?.[0] || '' }}</text>
                <text class="ig-caption">{{ shareCard.title || '' }}</text>
                <view class="ig-tags-row">
                  <text class="ig-tag" v-for="(h, i) in (shareCard.highlights || []).slice(0, 2)" :key="i">#{{ h }}</text>
                </view>
              </view>
            </view>
          </template>
        </view>

        <!-- Share Buttons -->
        <view class="share-actions">
          <text class="share-actions-title">分享到</text>
          <view class="share-buttons-row">
            <view
              v-for="ch in shareChannels"
              :key="ch.key"
              class="share-btn"
              @click="shareTo(ch.key)"
            >
              <view class="share-btn-icon" :class="'channel-' + ch.key">
                <text>{{ ch.icon }}</text>
              </view>
              <text class="share-btn-label">{{ ch.name }}</text>
            </view>
          </view>
        </view>

        <!-- Bottom save button -->
        <button class="btn-primary save-btn" @click="saveImage">保存图片到相册</button>
      </view>

      <!-- Error state -->
      <view v-else class="error-state">
        <text class="error-icon">😕</text>
        <text class="error-text">无法生成分享卡片</text>
        <text class="error-sub">请确保已创建行程后再试</text>
        <button class="btn-primary" @click="goBack">返回</button>
      </view>

      <view style="height: 60rpx;"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { usePlanStore } from '@/store/plan.js'
import { useThemeStore } from '@/store/theme.js'
import { shareAPI, planAPI } from '@/utils/api.js'

const planStore = usePlanStore()
const themeStore = useThemeStore()
const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')
const plan = computed(() => planStore.currentPlan)

// State
const loading = ref(true)
const shareCard = ref(null)
const currentTemplate = ref('long-image')
const planId = ref('')

// Templates
const templates = [
  { key: 'long-image', name: '长图', size: '1080x不限', previewIcon: '📜' },
  { key: 'short-video', name: '短视频', size: '1080x1920', previewIcon: '🎬' },
  { key: 'xiaohongshu', name: '小红书笔记', size: '1080x1440', previewIcon: '📕' },
  { key: 'instagram', name: 'Instagram', size: '1080x1920', previewIcon: '📱' }
]

// Share channels
const shareChannels = [
  { key: 'wechat', name: '微信好友', icon: '💬' },
  { key: 'moments', name: '朋友圈', icon: '🔸' },
  { key: 'douyin', name: '抖音', icon: '🎵' },
  { key: 'xiaohongshu', name: '小红书', icon: '📕' },
  { key: 'save', name: '保存图片', icon: '💾' }
]

// XHS Tags
const xhsTags = ['旅行攻略', '周末去哪儿', '旅行', '途划', 'AI规划', '旅游打卡']

// Labels
function paceLabel(pace) {
  const map = { relaxed: '悠闲', moderate: '适中', intense: '紧凑', fast: '暴走' }
  return map[pace] || pace || '适中'
}

function budgetLabel(key) {
  const map = {
    transport: '交通', accommodation: '住宿', dining: '餐饮',
    tickets: '门票', shopping: '购物', other: '其他'
  }
  return map[key] || key
}

// Switch template
function switchTemplate(key) {
  currentTemplate.value = key
}

// Load share card
async function loadShareCard() {
  loading.value = true
  try {
    // First try to get from the API
    const data = await shareAPI.generateShareCard(planId.value)
    if (data) {
      shareCard.value = {
        ...data,
        destinationEmoji: destinationEmoji(data)
      }
    } else if (plan.value) {
      // Fallback: build from plan store
      const p = plan.value
      shareCard.value = {
        title: p.title,
        destinations: p.destinations,
        dateRange: p.dateRange,
        totalBudget: p.totalBudget,
        pace: p.pace,
        highlights: p.highlights || extractHighlights(p),
        coverImage: p.coverImage,
        weather: p.weather,
        budgetBreakdown: p.budgetBreakdown,
        destinationEmoji: destinationEmoji(p)
      }
    }
  } catch (e) {
    // Fallback from plan store
    if (plan.value) {
      const p = plan.value
      shareCard.value = {
        title: p.title,
        destinations: p.destinations,
        dateRange: p.dateRange,
        totalBudget: p.totalBudget,
        pace: p.pace,
        highlights: p.highlights || extractHighlights(p),
        coverImage: p.coverImage,
        weather: p.weather,
        budgetBreakdown: p.budgetBreakdown,
        destinationEmoji: destinationEmoji(p)
      }
    }
  } finally {
    loading.value = false
  }
}

// Extract highlights from plan data
function extractHighlights(planData) {
  const highlights = []
  if (planData.days) {
    for (const day of planData.days) {
      if (day.items) {
        for (const item of day.items) {
          if (item.name && item.type === 'play') highlights.push(item.name)
        }
      }
    }
  }
  return highlights.slice(0, 5)
}

// Destination emoji
function destinationEmoji(data) {
  const cityEmojis = {
    '北京': '🏯', '上海': '🌃', '杭州': '🛶', '成都': '🐼',
    '西安': '🏛', '重庆': '🌉', '大理': '🏔', '丽江': '🏘',
    '三亚': '🏖', '厦门': '🌊', '青岛': '🍺', '苏州': '🏡',
    '南京': '🏰', '武汉': '🌉', '长沙': '🌶', '广州': '🍵',
    '深圳': '🏙', '昆明': '🌺', '桂林': '🏞', '拉萨': '🏔',
    '东京': '🗼', '大阪': '🏯', '京都': '⛩', '首尔': '🏯',
    '曼谷': '🛕', '巴厘岛': '🌴', '新加坡': '🦁',
    '巴黎': '🗼', '伦敦': '🎡', '纽约': '🗽', '罗马': '🏛'
  }
  if (data.destinations?.length) {
    for (const dest of data.destinations) {
      for (const [city, emoji] of Object.entries(cityEmojis)) {
        if (dest.includes(city)) return emoji
      }
    }
  }
  return '🌍'
}

// Share action
function shareTo(channel) {
  if (channel === 'save') {
    saveImage()
    return
  }
  // Track share
  if (planId.value) {
    shareAPI.shareCallback(planId.value, channel).catch(() => {})
  }
  uni.showToast({ title: `分享到 ${channel}`, icon: 'none' })
}

function saveImage() {
  uni.showToast({ title: '图片已保存到相册', icon: 'success' })
}

function goBack() {
  uni.navigateBack()
}

// On load
onLoad((options) => {
  if (options?.planId) {
    planId.value = options.planId
  } else if (plan.value?.planId) {
    planId.value = plan.value.planId
  }
  loadShareCard()
})
</script>

<style lang="scss" scoped>
@import '@/common/global.scss';

.share-page {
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
  .nav-back { font-size: 28rpx; color: var(--color-primary); }
  .nav-title { font-size: 32rpx; font-weight: 700; color: var(--text-primary); }
  .nav-right { width: 80rpx; }
}

.page-scroll {
  height: calc(100vh - calc(var(--status-bar-height, 44px) + 56rpx));
}

// Loading Skeleton
.loading-section {
  padding: 24rpx;
}

.sk-card {
  background: var(--bg-card);
  border-radius: 20rpx;
  overflow: hidden;
  margin-bottom: 24rpx;

  .sk-cover {
    width: 100%;
    height: 320rpx;
    background: var(--bg-input);
  }
  .sk-body {
    padding: 24rpx;
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }
}

.sk-section {
  background: var(--bg-card);
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;

  .sk-tag-row {
    display: flex;
    gap: 12rpx;
    margin-top: 16rpx;
    .sk-tag {
      width: 100rpx;
      height: 36rpx;
      border-radius: 18rpx;
      background: var(--bg-input);
    }
  }
  .sk-qr {
    width: 120rpx;
    height: 120rpx;
    background: var(--bg-input);
    border-radius: 12rpx;
    margin-top: 16rpx;
  }
}

.sk-line {
  height: 20rpx;
  border-radius: 8rpx;
  background: var(--bg-input);
  &.sk-line-lg { width: 80%; height: 28rpx; }
  &.sk-line-md { width: 60%; }
  &.sk-line-sm { width: 40%; }
  &.sk-line-xs { width: 30%; }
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

// Template Selector
.template-selector {
  padding: 20rpx 0;
  margin-bottom: 8rpx;
}

.template-scroll {
  white-space: nowrap;
  padding: 0 24rpx;
}

.template-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  margin-right: 24rpx;
  padding: 16rpx 20rpx;
  border-radius: 16rpx;
  background: var(--bg-input);
  border: 2rpx solid transparent;
  transition: all 0.3s ease;
  min-width: 140rpx;

  &.active {
    border-color: var(--color-primary);
    background: rgba(74, 144, 217, 0.08);
  }

  .template-preview {
    width: 60rpx;
    height: 80rpx;
    border-radius: 8rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 10rpx;

    &.preview-long-image { background: linear-gradient(135deg, #667eea, #764ba2); }
    &.preview-short-video { background: linear-gradient(135deg, #f093fb, #f5576c); }
    &.preview-xiaohongshu { background: linear-gradient(135deg, #ff4d4f, #ff6b6b); }
    &.preview-instagram { background: linear-gradient(135deg, #f09433, #e6683c, #dc2743, #cc2366, #bc1888); }

    .template-preview-icon { font-size: 24rpx; }
  }
  .template-name { font-size: 24rpx; color: var(--text-primary); font-weight: 500; }
  .template-size { font-size: 18rpx; color: var(--text-tertiary); }
}

// Share Card Preview Container
.share-card-preview {
  margin: 16rpx 24rpx;
  border-radius: 24rpx;
  overflow: hidden;
  box-shadow: var(--shadow-lg);
  background: var(--bg-card-solid);
}

// ===== LONG IMAGE MODE =====
.card-long {
  width: 100%;
}

.card-cover-full {
  width: 100%;
  height: 400rpx;
  position: relative;
  overflow: hidden;

  .cover-full-img { width: 100%; height: 100%; }
  .cover-full-placeholder {
    width: 100%;
    height: 100%;
    background: var(--btn-gradient);
    display: flex;
    align-items: center;
    justify-content: center;
    .cover-full-emoji { font-size: 100rpx; }
  }
  .cover-overlay {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 48rpx 32rpx 32rpx;
    background: linear-gradient(transparent, rgba(0,0,0,0.7));
    .cover-title-lg {
      font-size: 40rpx;
      font-weight: 800;
      color: #fff;
      display: block;
      text-shadow: 0 2rpx 8rpx rgba(0,0,0,0.3);
    }
    .cover-subtitle {
      font-size: 26rpx;
      color: rgba(255,255,255,0.85);
      display: block;
      margin-top: 8rpx;
    }
  }
}

.card-section {
  padding: 24rpx 32rpx;
  border-bottom: 1px solid var(--divider);
}

.info-row {
  display: flex;
  justify-content: space-around;
}

.info-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  .info-icon { font-size: 32rpx; }
  .info-text { font-size: 24rpx; color: var(--text-secondary); font-weight: 500; }
}

.section-label {
  font-size: 26rpx;
  font-weight: 700;
  color: var(--text-primary);
  display: block;
  margin-bottom: 16rpx;
}

.highlight-list {
  .highlight-item {
    display: flex;
    align-items: flex-start;
    gap: 16rpx;
    margin-bottom: 12rpx;
    .hl-num {
      width: 36rpx;
      height: 36rpx;
      border-radius: 50%;
      background: var(--color-primary);
      color: #fff;
      font-size: 22rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-weight: 700;
    }
    .hl-text { font-size: 26rpx; color: var(--text-primary); line-height: 1.5; }
  }
}

.budget-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  .budget-chip {
    display: flex;
    align-items: center;
    gap: 8rpx;
    padding: 10rpx 20rpx;
    background: var(--bg-input);
    border-radius: 20rpx;
    .bc-label { font-size: 22rpx; color: var(--text-tertiary); }
    .bc-value { font-size: 24rpx; color: var(--color-primary); font-weight: 600; }
  }
}

.weather-bar {
  display: flex;
  align-items: center;
  gap: 20rpx;
  padding: 16rpx;
  background: var(--bg-input);
  border-radius: 16rpx;
  .weather-icon-lg { font-size: 52rpx; }
  .weather-text {
    .weather-temp-lg { font-size: 36rpx; font-weight: 700; color: var(--text-primary); display: block; }
    .weather-cond { font-size: 24rpx; color: var(--text-secondary); }
  }
}

.qr-section {
  text-align: center;
  .qr-box {
    width: 144rpx;
    height: 144rpx;
    background: var(--bg-input);
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 12rpx;
    .qr-placeholder { font-size: 24rpx; color: var(--text-tertiary); }
  }
  .qr-tip { font-size: 22rpx; color: var(--text-tertiary); display: block; }
}

.card-footer {
  padding: 24rpx 32rpx;
  text-align: center;
  background: var(--bg-input);
  .brand-name { font-size: 24rpx; color: var(--text-secondary); font-weight: 700; display: block; }
  .brand-slogan { font-size: 20rpx; color: var(--text-tertiary); }
}

// ===== SHORT VIDEO MODE (9:16) =====
.card-video {
  aspect-ratio: 9 / 16;
  position: relative;
  overflow: hidden;
}

.video-cover {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  .video-img { width: 100%; height: 100%; }
  .video-placeholder {
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, #1a1a2e, #16213e);
    display: flex;
    align-items: center;
    justify-content: center;
    .video-emoji { font-size: 100rpx; }
  }
  .video-play-btn {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    background: rgba(255,255,255,0.3);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    .play-icon { font-size: 40rpx; color: #fff; margin-left: 6rpx; }
  }
  .video-overlay-bottom {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 48rpx 28rpx 28rpx;
    background: linear-gradient(transparent, rgba(0,0,0,0.6));
    .video-title-overlay { font-size: 36rpx; font-weight: 800; color: #fff; display: block; }
    .video-sub-overlay { font-size: 24rpx; color: rgba(255,255,255,0.8); display: block; margin-top: 6rpx; }
  }
}

.video-tags {
  position: absolute;
  left: 28rpx;
  top: 28rpx;
  display: flex;
  flex-direction: column;
  gap: 10rpx;
  .video-tag {
    font-size: 22rpx;
    color: #fff;
    background: rgba(0,0,0,0.3);
    backdrop-filter: blur(8px);
    padding: 6rpx 16rpx;
    border-radius: 16rpx;
  }
}

// ===== XIAOHONGSHU MODE =====
.card-xhs {
  padding: 24rpx;
}

.xhs-photos {
  display: flex;
  gap: 8rpx;
  height: 360rpx;
  border-radius: 16rpx;
  overflow: hidden;
  margin-bottom: 20rpx;
}

.xhs-main-photo {
  flex: 3;
  .xhs-img { width: 100%; height: 100%; }
  .xhs-placeholder {
    width: 100%; height: 100%;
    background: var(--bg-input);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 52rpx;
  }
}

.xhs-sub-photos {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  .xhs-sub-photo {
    flex: 1;
    .xhs-sub-placeholder {
      width: 100%; height: 100%;
      background: var(--bg-input);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32rpx;
    }
  }
}

.xhs-title {
  font-size: 36rpx;
  font-weight: 800;
  color: var(--text-primary);
  display: block;
  margin-bottom: 16rpx;
}

.xhs-user-bar {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 20rpx;
  .xhs-avatar {
    width: 48rpx; height: 48rpx;
    border-radius: 50%;
    background: var(--bg-input);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24rpx;
  }
  .xhs-username { font-size: 24rpx; color: var(--text-secondary); flex: 1; }
  .xhs-follow {
    font-size: 22rpx;
    color: #fff;
    background: var(--color-danger);
    padding: 6rpx 16rpx;
    border-radius: 20rpx;
  }
}

.xhs-body {
  font-size: 28rpx;
  color: var(--text-primary);
  line-height: 1.8;
  display: block;
  margin-bottom: 20rpx;
  white-space: pre-wrap;
}

.xhs-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  .xhs-tag {
    font-size: 22rpx;
    color: var(--color-primary);
    font-weight: 500;
  }
}

// ===== INSTAGRAM STORY MODE =====
.card-ig {
  aspect-ratio: 9 / 16;
  position: relative;
  overflow: hidden;
  .ig-img { width: 100%; height: 100%; }
  .ig-placeholder {
    width: 100%; height: 100%;
    background: linear-gradient(135deg, #667eea, #764ba2);
    display: flex;
    align-items: center;
    justify-content: center;
    .ig-emoji { font-size: 120rpx; }
  }
  .ig-gradient {
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 40%;
    background: linear-gradient(rgba(0,0,0,0.5), transparent);
  }
  .ig-top-bar {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    padding: 28rpx;
    display: flex;
    justify-content: space-between;
    align-items: center;
    .ig-username-text { font-size: 24rpx; color: #fff; font-weight: 700; }
    .ig-more { font-size: 32rpx; color: #fff; }
  }
  .ig-bottom {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 28rpx;
    .ig-location {
      font-size: 22rpx;
      color: rgba(255,255,255,0.9);
      display: block;
      margin-bottom: 6rpx;
    }
    .ig-caption {
      font-size: 28rpx;
      color: #fff;
      display: block;
      margin-bottom: 10rpx;
      font-weight: 600;
      text-shadow: 0 1rpx 4rpx rgba(0,0,0,0.3);
    }
    .ig-tags-row {
      display: flex;
      gap: 12rpx;
      .ig-tag {
        font-size: 22rpx;
        color: rgba(255,255,255,0.85);
      }
    }
  }
}

// Share Actions
.share-actions {
  margin: 32rpx 24rpx 16rpx;

  .share-actions-title {
    font-size: 28rpx;
    font-weight: 600;
    color: var(--text-primary);
    display: block;
    margin-bottom: 20rpx;
  }
}

.share-buttons-row {
  display: flex;
  justify-content: space-around;
}

.share-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10rpx;

  .share-btn-icon {
    width: 88rpx;
    height: 88rpx;
    border-radius: 24rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 40rpx;
    transition: all 0.2s ease;

    &.channel-wechat     { background: #07C160; }
    &.channel-moments    { background: #07C160; }
    &.channel-douyin     { background: #000; }
    &.channel-xiaohongshu { background: #FF2442; }
    &.channel-save       { background: var(--btn-gradient); }
  }

  .share-btn-label {
    font-size: 22rpx;
    color: var(--text-secondary);
  }
}

.save-btn {
  width: calc(100% - 48rpx);
  margin: 24rpx 24rpx;
}

// Error State
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 160rpx 48rpx 48rpx;
  text-align: center;

  .error-icon { font-size: 80rpx; margin-bottom: 24rpx; }
  .error-text { font-size: 32rpx; font-weight: 600; color: var(--text-primary); margin-bottom: 12rpx; }
  .error-sub { font-size: 26rpx; color: var(--text-tertiary); margin-bottom: 40rpx; }
}
</style>
