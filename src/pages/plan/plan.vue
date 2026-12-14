<template>
  <view class="plan-page" :class="themeClass">
    <!-- Navigation Bar -->
    <view class="nav-bar">
      <text class="nav-back" @click="goBack">&#8592; 返回</text>
      <text class="nav-title">{{ plan?.title || '行程详情' }}</text>
      <view class="nav-actions">
        <text class="nav-icon-btn" @click="toggleViewMode">{{ viewMode === 'simple' ? '📋' : '📝' }}</text>
        <text v-if="!isDemo" class="nav-icon-btn" @click="toShare">&#128228;</text>
      </view>
    </view>

    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false" v-if="plan">
      <text class="demo-banner" v-if="isDemo">演示路线 · 仅列示例餐费，不含交通、门票或住宿；保存后可直接进入行程库。</text>
      <text class="demo-banner" v-if="isDemo && plan.pinnedPoiName">已保留自选景点：{{ plan.pinnedPoiName }}，第 1 天第一站。</text>
      <button v-if="isDemo && parsedDays.length" class="export-preview-button" @click="openItineraryExport">导出行程文本</button>
      <!-- Weather Summary Header -->
      <view class="weather-summary card-glass" @click="toWeatherDetail" v-if="planWeather">
        <view class="weather-top">
          <view class="weather-info">
            <text class="weather-date">{{ plan.dateRange?.start }} ~ {{ plan.dateRange?.end }}</text>
            <text class="weather-temp">{{ planWeather.tempRange }} | {{ planWeather.condition }}</text>
          </view>
          <text class="weather-icon">{{ planWeather.icon || '🌤' }}</text>
        </view>
        <view class="weather-tags" v-if="planWeather">
          <text class="weather-tag" v-if="planWeather.uv">紫外线 {{ planWeather.uv }}</text>
          <text class="weather-tag" v-if="planWeather.aqi">AQI {{ planWeather.aqi }}</text>
          <text class="weather-tag" v-if="planWeather.humidity">湿度 {{ planWeather.humidity }}</text>
        </view>
        <text class="weather-tip" v-if="planWeather.tip">{{ planWeather.tip }}</text>
        <text class="weather-more">查看逐日预报 & 行李清单 &#8250;</text>
      </view>

      <!-- Budget Overview -->
      <view class="budget-bar card">
        <view class="budget-items">
          <view class="budget-item">
            <text class="budget-val">¥{{ plan.totalBudget || 0 }}</text>
            <text class="budget-lbl">{{ isDemo ? '示例餐费' : '总预算' }}</text>
          </view>
          <view class="budget-item">
            <text class="budget-val">¥{{ plan.perDayBudget || 0 }}</text>
            <text class="budget-lbl">日均</text>
          </view>
          <view class="budget-item">
            <text class="budget-val">{{ plan.dayCount || 0 }}天</text>
            <text class="budget-lbl">行程</text>
          </view>
          <view class="budget-item">
            <text class="budget-val">{{ paceLabel(plan.pace) }}</text>
            <text class="budget-lbl">节奏</text>
          </view>
        </view>
      </view>

      <!-- Day Navigation: Horizontal Scrollable Tabs -->
      <view class="day-nav-section">
        <scroll-view class="day-nav-scroll" scroll-x enhanced :show-scrollbar="false">
          <view class="day-nav-inner">
            <view
              v-for="(day, di) in parsedDays"
              :key="di"
              class="day-nav-item"
              :class="{ active: activeDay === di }"
              @click="activeDay = di"
            >
              <text class="day-nav-label">Day{{ di + 1 }}</text>
              <text class="day-nav-date">{{ day.date || '' }}</text>
              <text class="day-nav-city" v-if="day.city">{{ day.city }}</text>
              <view class="day-nav-dot" v-if="activeDay === di"></view>
            </view>
          </view>
        </scroll-view>
      </view>

      <!-- ===== SIMPLE VIEW ===== -->
      <template v-if="viewMode === 'simple'">
        <view v-if="currentDayData" class="simple-day-card card">
          <!-- Day Header -->
          <view class="simple-day-header">
            <view class="day-header-left">
              <text class="day-badge">Day{{ activeDay + 1 }}</text>
              <text class="day-date-text">{{ currentDayData.date }}</text>
            </view>
            <view class="day-header-right" v-if="currentDayData.weather">
              <text class="day-weather-icon">{{ currentDayData.weather.icon || '⛅' }}</text>
              <text class="day-weather-temp">{{ currentDayData.weather.temp }}</text>
            </view>
          </view>

          <!-- City Tag -->
          <text class="day-city-tag" v-if="currentDayData.city">📍 {{ currentDayData.city }}</text>

          <!-- Highlights -->
          <view class="day-highlights">
            <text class="hl-section-title">今日亮点</text>
            <view class="hl-grid">
              <view v-for="(hl, i) in getDayHighlights(currentDayData)" :key="i" class="hl-card">
                <text class="hl-emoji">{{ typeEmoji(hl.type) }}</text>
                <view class="hl-info">
                  <text class="hl-name">{{ hl.name }}</text>
                  <text class="hl-time">{{ hl.time }}</text>
                </view>
              </view>
            </view>
          </view>

          <!-- Meals -->
          <view class="day-meals" v-if="getDayMeals(currentDayData).length > 0">
            <text class="hl-section-title">🍽 餐饮安排</text>
            <view class="meals-row">
              <view v-for="meal in getDayMeals(currentDayData)" :key="meal.type" class="meal-item">
                <text class="meal-type">{{ mealLabel(meal.type) }}</text>
                <text class="meal-name">{{ meal.name }}</text>
              </view>
            </view>
          </view>

          <!-- Budget for this day -->
          <view class="day-budget-mini" v-if="currentDayData.dayBudget">
            <text class="db-label">本日预算</text>
            <text class="db-value">¥{{ currentDayData.dayBudget }}</text>
          </view>

          <text class="view-detail-link" @click="viewMode = 'detailed'">
            查看详细行程安排 ›
          </text>
        </view>
      </template>

      <!-- ===== DETAILED VIEW ===== -->
      <template v-if="viewMode === 'detailed'">
        <view v-if="currentDayData" class="detailed-day-card card">
          <!-- Day Header -->
          <view class="detailed-day-header">
            <view class="day-header-left">
              <text class="day-badge large">Day{{ activeDay + 1 }}</text>
              <view>
                <text class="day-date-text-large">{{ currentDayData.date }}</text>
                <text class="day-city-tag-lg" v-if="currentDayData.city">📍 {{ currentDayData.city }}</text>
              </view>
            </view>
            <view class="day-header-extra" v-if="currentDayData.weather">
              <text class="day-weather-large">{{ currentDayData.weather.icon || '⛅' }}</text>
              <text class="day-temp-text">{{ currentDayData.weather.temp }}</text>
            </view>
          </view>

          <!-- Timeline View -->
          <view class="timeline">
            <view v-for="(item, ii) in currentDayData.items" :key="ii">
              <!-- Transport Guidance between items -->
              <view v-if="ii > 0 && getTransportGuidance(currentDayData.items[ii - 1], item)" class="transport-row">
                <view class="transport-line"></view>
                <view class="transport-info">
                  <text class="transport-icon">{{ getTransportGuidance(currentDayData.items[ii - 1], item).icon }}</text>
                  <text class="transport-text">{{ getTransportGuidance(currentDayData.items[ii - 1], item).text }}</text>
                </view>
              </view>

              <!-- Timeline Item -->
              <view class="timeline-item">
                <view class="tl-dot" :class="item.type || 'play'">
                  <text class="tl-dot-emoji">{{ typeEmoji(item.type) }}</text>
                </view>
                <view class="tl-connector" v-if="ii < currentDayData.items.length - 1"></view>
                <view class="tl-content">
                  <!-- Time Badge -->
                  <view class="tl-time-row">
                    <text class="tl-time-badge">{{ item.time || '--:--' }}</text>
                    <text class="tl-duration" v-if="item.duration">⏱ {{ item.duration }}</text>
                    <text class="tl-cost-badge" v-if="item.cost">¥{{ item.cost }}</text>
                  </view>

                  <!-- POI Card -->
                  <view class="tl-poi-card" :class="'poi-type-' + (item.type || 'play')">
                    <view class="tl-poi-header">
                      <text class="tl-poi-name">{{ item.name }}</text>
                      <text class="tl-type-tag">{{ typeLabel(item.type) }}</text>
                    </view>
                    <text class="tl-poi-desc" v-if="item.description">{{ item.description }}</text>
                    <view class="tl-poi-meta" v-if="item.tips || item.rating">
                      <text class="tl-poi-tip" v-if="item.tips">💡 {{ item.tips }}</text>
                      <text class="tl-poi-rating" v-if="item.rating">⭐ {{ item.rating }}</text>
                    </view>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- Load more day indicator -->
        <text class="view-simple-link" @click="viewMode = 'simple'">
          ← 切换到概要视图
        </text>
      </template>

      <!-- Meal Pairing Display (Full Page) -->
      <view class="section-card card" v-if="currentDayMeals.length > 0">
        <text class="section-card-title">🍽 餐饮推荐</text>
        <view class="meal-cards">
          <view v-for="meal in currentDayMeals" :key="meal.type" class="meal-card" :class="'meal-type-' + meal.type">
            <view class="meal-card-header">
              <text class="meal-card-type">{{ mealLabel(meal.type) }}</text>
              <text class="meal-card-time">{{ meal.time || '' }}</text>
            </view>
            <text class="meal-card-name">{{ meal.name }}</text>
            <text class="meal-card-desc" v-if="meal.description">{{ meal.description }}</text>
            <view class="meal-card-meta" v-if="meal.cost || meal.rating">
              <text class="meal-cost" v-if="meal.cost">¥{{ meal.cost }}/人</text>
              <text class="meal-rating" v-if="meal.rating">⭐ {{ meal.rating }}</text>
            </view>
          </view>
        </view>
      </view>

      <!-- Budget Breakdown Panel -->
      <view class="section-card card" v-if="budgetBreakdown && Object.keys(budgetBreakdown).length > 0">
        <text class="section-card-title">💰 预算明细</text>
        <view class="budget-breakdown">
          <view v-for="(val, key) in budgetBreakdown" :key="key" class="bb-row">
            <view class="bb-left">
              <text class="bb-icon">{{ budgetIcon(key) }}</text>
              <text class="bb-label">{{ budgetLabel(key) }}</text>
            </view>
            <view class="bb-right">
              <text class="bb-value">¥{{ val }}</text>
              <view class="bb-bar-bg">
                <view class="bb-bar-fill" :style="{ width: budgetPercent(val) + '%' }"></view>
              </view>
              <text class="bb-percent">{{ budgetPercent(val) }}%</text>
            </view>
          </view>
        </view>
      </view>

      <view style="height: 160rpx;"></view>
    </scroll-view>

    <!-- Empty State -->
    <view v-if="!plan" class="empty-state">
      <view class="empty-illustration">
        <text class="empty-icon">&#128747;</text>
      </view>
      <template v-if="planLoading">
        <text class="empty-text">正在加载行程…</text>
      </template>
      <template v-else-if="planLoadFailed">
        <text class="empty-text">{{ isDemo ? '当前浏览器没有这份行程' : '暂时无法加载行程' }}</text>
        <text class="empty-sub">{{ isDemo ? '试用行程只保存在创建时使用的浏览器，不会跨设备同步。' : '请稍后重试，或到行程库重新打开。' }}</text>
        <view class="empty-actions">
          <button class="btn-primary" @click="isDemo ? openTripLibrary() : loadPlanData()">{{ isDemo ? '查看本机行程' : '重试' }}</button>
          <button class="btn-secondary" @click="goHome">返回首页</button>
        </view>
      </template>
      <template v-else>
        <text class="empty-text">还没有生成行程</text>
        <text class="empty-sub">去首页开始规划你的梦想之旅</text>
        <button class="btn-primary" @click="goHome">开始规划</button>
      </template>
    </view>

    <!-- Fixed Bottom Action Bar -->
    <view class="bottom-bar" :class="themeClass" v-if="plan">
      <button class="action-btn regenerate-btn" @click="showRegenerateModal = true">
        <text class="action-btn-icon">🔄</text>
        <text class="action-btn-text">重新生成</text>
      </button>
      <button class="action-btn save-btn" @click="demoSaved ? openTripLibrary() : savePlan()">
        <text class="action-btn-icon">💾</text>
        <text class="action-btn-text">{{ demoSaved ? '查看行程库' : '保存行程' }}</text>
      </button>
      <button v-if="!isDemo" class="action-btn share-btn-primary" @click="toShare">
        <text class="action-btn-icon">📤</text>
        <text class="action-btn-text">分享</text>
      </button>
    </view>

    <view v-if="exportVisible" class="modal-overlay" @click="exportVisible = false">
      <view class="modal-sheet card" @click.stop>
        <text class="sheet-title">行程文本</text>
        <text class="export-caption">可复制到备忘录或发给同行人。途划不会自动发送。</text>
        <textarea v-model="exportText" class="export-text" :maxlength="-1" />
        <text v-if="exportNotice" class="export-caption">{{ exportNotice }}</text>
        <view class="export-actions">
          <button class="btn-secondary" @click="exportVisible = false">关闭预览</button>
          <button class="btn-primary" :disabled="!exportText.trim()" @click="copyItineraryExport">复制文本</button>
        </view>
      </view>
    </view>

    <!-- Regenerate Preferences Modal -->
    <view class="modal-overlay" v-if="showRegenerateModal" @click="showRegenerateModal = false">
      <view class="modal-sheet card" @click.stop>
        <view class="sheet-handle"></view>
        <text class="sheet-title">调整偏好并重新生成</text>

        <view class="form-group">
          <text class="form-label">节奏偏好</text>
          <view class="pace-options">
            <view
              v-for="p in paces"
              :key="p.key"
              class="pace-option"
              :class="{ selected: regenPrefs.pace === p.key }"
              @click="regenPrefs.pace = p.key"
            >
              <text>{{ p.label }}</text>
            </view>
          </view>
        </view>

        <view class="form-group">
          <text class="form-label">预算等级</text>
          <view class="pace-options">
            <view
              v-for="b in budgetLevels"
              :key="b.key"
              class="pace-option"
              :class="{ selected: regenPrefs.budgetLevel === b.key }"
              @click="regenPrefs.budgetLevel = b.key"
            >
              <text>{{ b.label }}</text>
            </view>
          </view>
        </view>

        <view class="form-group">
          <text class="form-label">行程天数</text>
          <view class="days-stepper">
            <text class="stepper-btn" @click="regenPrefs.dayCount = Math.max(1, regenPrefs.dayCount - 1)">−</text>
            <text class="stepper-value">{{ regenPrefs.dayCount }}</text>
            <text class="stepper-btn" @click="regenPrefs.dayCount = Math.min(14, regenPrefs.dayCount + 1)">+</text>
          </view>
        </view>

        <view class="form-group">
          <text class="form-label">额外需求</text>
          <textarea
            class="input-field textarea-sm"
            v-model="regenPrefs.extraNotes"
            placeholder="比如：想要更多美食推荐、增加小众景点..."
            :maxlength="300"
          />
        </view>

        <button class="btn-primary form-submit" @click="doRegenerate" :disabled="regenerating">
          {{ regenerating ? '生成中...' : '重新生成' }}
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { usePlanStore } from '@/store/plan.js'
import { useThemeStore } from '@/store/theme.js'
import { isDemo, planAPI, weatherAPI } from '@/utils/api.js'
import { itineraryToText } from '@/utils/export-itinerary.mjs'

const planStore = usePlanStore()
const themeStore = useThemeStore()

const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')
const plan = computed(() => planStore.currentPlan)
const demoSaved = computed(() => isDemo && plan.value?.status === 'saved')

// State
const viewMode = ref('simple') // 'simple' | 'detailed'
const activeDay = ref(0)
const planWeather = ref(null)
const showRegenerateModal = ref(false)
const regenerating = ref(false)
const planIdFromRoute = ref('')
const planLoading = ref(false)
const planLoadFailed = ref(false)
const exportVisible = ref(false)
const exportText = ref('')
const exportNotice = ref('')

// Regenerate preferences
const paces = [
  { key: 'relaxed', label: '悠闲' },
  { key: 'moderate', label: '适中' },
  { key: 'intense', label: '紧凑' },
  { key: 'fast', label: '暴走' }
]
const budgetLevels = [
  { key: 'budget', label: '穷游' },
  { key: 'moderate', label: '舒适' },
  { key: 'luxury', label: '轻奢' },
  { key: 'premium', label: '豪华' }
]
const regenPrefs = ref({
  pace: '',
  budgetLevel: '',
  dayCount: 3,
  extraNotes: ''
})

// Parse plan_json / days from the plan
const parsedDays = computed(() => {
  if (!plan.value) return []

  // Try plan_json first (the rich AI content)
  if (plan.value.planJson) {
    try {
      const json = typeof plan.value.planJson === 'string'
        ? JSON.parse(plan.value.planJson)
        : plan.value.planJson
      if (json.days) return json.days
      if (Array.isArray(json)) return json
    } catch (e) {}
  }

  // Try content field
  if (plan.value.content) {
    try {
      const content = typeof plan.value.content === 'string'
        ? JSON.parse(plan.value.content)
        : plan.value.content
      if (content.days) return content.days
      if (Array.isArray(content)) return content
    } catch (e) {}
  }

  // Fallback to plan.days
  if (plan.value.days) {
    return plan.value.days
  }

  return []
})

// Current day data
const currentDayData = computed(() => {
  return parsedDays.value[activeDay.value] || null
})

// Current day meals
const currentDayMeals = computed(() => {
  return getDayMeals(currentDayData.value)
})

// Budget breakdown
const budgetBreakdown = computed(() => {
  if (!plan.value) return null

  // From plan_json
  if (plan.value.planJson) {
    try {
      const json = typeof plan.value.planJson === 'string'
        ? JSON.parse(plan.value.planJson)
        : plan.value.planJson
      if (json.budgetBreakdown) return json.budgetBreakdown
      if (json.budget) return json.budget
    } catch (e) {}
  }

  // From plan directly
  if (plan.value.budgetBreakdown) return plan.value.budgetBreakdown

  // Build from days
  const breakdown = { transport: 0, accommodation: 0, dining: 0, tickets: 0, shopping: 0, other: 0 }
  if (parsedDays.value.length > 0) {
    for (const day of parsedDays.value) {
      if (day.items) {
        for (const item of day.items) {
          const cost = parseFloat(item.cost) || 0
          const type = item.type || 'other'
          if (type === 'transport') breakdown.transport += cost
          else if (type === 'hotel') breakdown.accommodation += cost
          else if (type === 'food' || type === 'drink') breakdown.dining += cost
          else if (type === 'play') breakdown.tickets += cost
          else if (type === 'enjoy') breakdown.shopping += cost
          else breakdown.other += cost
        }
      }
    }
  }
  return breakdown
})

// Helpers
function getDayHighlights(dayData) {
  if (!dayData?.items) return []
  return dayData.items.filter(i => i.type === 'play' || i.type === 'enjoy').slice(0, 5)
}

function getDayMeals(dayData) {
  if (!dayData?.items) return []
  return dayData.items.filter(i => i.type === 'food' || i.type === 'drink' || i._mealType)
}

function getTransportGuidance(prevItem, currentItem) {
  if (isDemo || !prevItem || !currentItem) return null
  // If plan_json provides transport info
  if (currentItem.transport) {
    return currentItem.transport
  }
  // Simple heuristic
  const dist = currentItem._distance || prevItem._nextDistance
  if (dist === 'walk' || (dist && parseInt(dist) <= 1)) {
    return { icon: '🚶', text: '步行 5分钟' }
  }
  if (dist && parseInt(dist) <= 3) {
    return { icon: '🚌', text: '公交 15分钟' }
  }
  if (dist && parseInt(dist) > 3) {
    return { icon: '🚕', text: '打车 20分钟' }
  }
  return { icon: '🚶', text: '步行前往' }
}

function typeEmoji(type) {
  const map = {
    food: '🍜', drink: '☕', play: '🎯', enjoy: '🎭',
    transport: '🚕', hotel: '🏨', shopping: '🛍', nature: '🌿',
    culture: '🏛', adventure: '🧗'
  }
  return map[type] || '📍'
}

function typeLabel(type) {
  const map = {
    food: '餐饮', drink: '饮品', play: '游玩', enjoy: '休闲',
    transport: '交通', hotel: '住宿', shopping: '购物', nature: '自然',
    culture: '文化', adventure: '冒险'
  }
  return map[type] || type || '景点'
}

function mealLabel(type) {
  const map = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐', snack: '小吃', drink: '饮品', food: '餐厅' }
  return map[type] || type || '用餐'
}

function paceLabel(pace) {
  const map = { relaxed: '悠闲', moderate: '适中', intense: '紧凑', fast: '暴走' }
  return map[pace] || pace || '适中'
}

function budgetIcon(key) {
  const map = { transport: '🚕', accommodation: '🏨', dining: '🍽', tickets: '🎫', shopping: '🛍', other: '📦' }
  return map[key] || '💰'
}

function budgetLabel(key) {
  const map = { transport: '交通', accommodation: '住宿', dining: '餐饮', tickets: '门票', shopping: '购物', other: '其他' }
  return map[key] || key
}

function budgetPercent(val) {
  const breakdown = budgetBreakdown.value
  if (!breakdown) return 0
  const total = Object.values(breakdown).reduce((sum, v) => sum + (parseFloat(v) || 0), 0)
  if (total === 0) return 0
  return Math.round((parseFloat(val) || 0) / total * 100)
}

// View toggle
function toggleViewMode() {
  viewMode.value = viewMode.value === 'simple' ? 'detailed' : 'simple'
}

// Load plan data
async function loadPlanData() {
  // If we have a planId from route, load it
  if (planIdFromRoute.value && (!plan.value || plan.value.planId !== planIdFromRoute.value)) {
    planStore.setCurrentPlan(null)
    planWeather.value = null
    planLoading.value = true
    planLoadFailed.value = false
    try {
      const data = await planAPI.getPlanDetail(planIdFromRoute.value)
      if (!data) throw new Error('PLAN_NOT_FOUND')
      planStore.setCurrentPlan(data)
    } catch (error) {
      planLoadFailed.value = true
      if (!isDemo) console.error('Failed to load plan:', error)
      return
    } finally {
      planLoading.value = false
    }
  }

  if (isDemo) return
  // Load weather
  const planId = planIdFromRoute.value || plan.value?.planId
  if (planId) {
    try {
      // Try new endpoint first
      const weather = await planAPI.getPlanWeather(planId)
      if (weather) {
        planWeather.value = weather
        return
      }
    } catch (e) {}
    try {
      // Fallback
      planWeather.value = await weatherAPI.getWeatherSummary(planId)
    } catch (e) {}
  }
}

// Save plan
async function savePlan() {
  const planId = planIdFromRoute.value || plan.value?.planId
  if (!planId) {
    uni.showToast({ title: '请先生成行程', icon: 'none' })
    return
  }
  try {
    const saved = await planAPI.savePlan(planId, { status: 'SAVED' })
    if (isDemo && saved) planStore.setCurrentPlan(saved)
    uni.showToast({ title: '已保存', icon: 'success' })
  } catch (e) {
    uni.showToast({ title: e.message || '保存失败', icon: 'none' })
  }
}

// Regenerate
async function doRegenerate() {
  const planId = planIdFromRoute.value || plan.value?.planId
  if (!planId) return
  regenerating.value = true
  try {
    const prefs = {}
    if (regenPrefs.value.pace) prefs.pace = regenPrefs.value.pace
    if (regenPrefs.value.budgetLevel) prefs.budget = regenPrefs.value.budgetLevel
    if (regenPrefs.value.dayCount) prefs.dayCount = regenPrefs.value.dayCount
    if (regenPrefs.value.extraNotes) prefs.extraNotes = regenPrefs.value.extraNotes

    const data = await planAPI.regeneratePlan(planId, prefs)
    if (data) {
      planStore.setCurrentPlan(data)
    }
    showRegenerateModal.value = false
    activeDay.value = 0
    uni.showToast({ title: '重新生成成功', icon: 'success' })
    await loadPlanData()
  } catch (e) {
    uni.showToast({ title: e.message || '生成失败', icon: 'none' })
  } finally {
    regenerating.value = false
  }
}

function openItineraryExport() {
  const result = itineraryToText(plan.value, parsedDays.value)
  if (!result) return
  exportText.value = result
  exportNotice.value = ''
  exportVisible.value = true
}

function copyItineraryExport() {
  const data = exportText.value.trim()
  if (!data) return
  uni.setClipboardData({
    data,
    showToast: false,
    success: () => { exportNotice.value = '已复制到剪贴板。' },
    fail: () => { exportNotice.value = '当前浏览器未允许访问剪贴板。可选中上方文字手动复制。' }
  })
}

// Navigation
function goBack() {
  uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/index/index' }) })
}
function openTripLibrary() { uni.switchTab({ url: '/pages/trips/trips' }) }
function goHome() { uni.switchTab({ url: '/pages/index/index' }) }
function toShare() {
  const planId = planIdFromRoute.value || plan.value?.planId
  uni.navigateTo({ url: `/pages/share/share?planId=${planId || ''}` })
}
function toWeatherDetail() {
  const planId = planIdFromRoute.value || plan.value?.planId
  uni.navigateTo({ url: `/pages/plan-weather/plan-weather?planId=${planId || ''}` })
}

// Watch activeDay to sync with scroll view (actual implementation would auto-scroll)
watch(activeDay, () => {
  // Could trigger scroll position adjustment here
})

// Init
onLoad((options) => {
  if (options?.planId) {
    planIdFromRoute.value = options.planId
  }
  loadPlanData()
})

// When plan changes from store, re-init prefs
watch(() => plan.value, (newPlan) => {
  if (newPlan && !regenPrefs.value.pace) {
    regenPrefs.value.pace = newPlan.pace || 'moderate'
    regenPrefs.value.dayCount = newPlan.dayCount || 3
    regenPrefs.value.budgetLevel = newPlan.budgetLevel || 'moderate'
  }
}, { immediate: true })
</script>

<style lang="scss" scoped>
@import '@/common/global.scss';

.export-preview-button { display: block; margin: 0 16px 12px; min-height: 44px; color: var(--text-link); background: var(--bg-input); font-size: 15px; }
.export-caption { display: block; margin: 8px 0 12px; font-size: 14px; line-height: 1.5; color: var(--text-secondary); }
.export-text { box-sizing: border-box; width: 100%; height: 210px; padding: 12px; border-radius: 12px; color: var(--text-primary); background: var(--bg-input); font-size: 14px; line-height: 1.55; }
.export-actions { display: flex; flex-wrap: wrap; justify-content: end; gap: 10px; margin-top: 12px; }
.export-actions button { margin: 0; padding: 0 14px; min-height: 44px; font-size: 15px; }
.demo-banner { display: block; margin: 16px; padding: 12px; border-radius: 12px; color: var(--text-primary); background: var(--bg-input); font-size: 14px; line-height: 1.45; }

.plan-page {
  min-height: 100vh;
  background: var(--bg-page);
  transition: all 0.3s ease;
  padding-bottom: 160rpx;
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
  .nav-back {
    display: flex;
    align-items: center;
    gap: 6rpx;
    padding: 12rpx 20rpx;
    font-size: 26rpx;
    color: var(--color-primary);
    background: rgba(255, 140, 66, 0.1);
    border-radius: 30rpx;
    font-weight: 600;
    transition: all 0.2s ease;
  }
  .nav-title {
    font-size: 32rpx;
    font-weight: 700;
    color: var(--text-primary);
    flex: 1;
    text-align: center;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .nav-actions {
    display: flex;
    gap: 16rpx;
    .nav-icon-btn { font-size: 32rpx; padding: 4rpx; }
  }
}

.page-scroll {
  height: calc(100vh - calc(var(--status-bar-height, 44px) + 56rpx));
}

// Weather Summary
.weather-summary {
  margin: 16rpx 24rpx;
  padding: 24rpx;
  border-radius: 20rpx;
  .weather-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12rpx;
    .weather-date { font-size: 26rpx; color: var(--text-secondary); display: block; }
    .weather-temp { font-size: 36rpx; font-weight: 700; color: var(--text-primary); }
    .weather-icon { font-size: 56rpx; }
  }
  .weather-tags {
    display: flex;
    gap: 12rpx;
    margin-bottom: 12rpx;
    flex-wrap: wrap;
    .weather-tag {
      font-size: 22rpx;
      padding: 4rpx 16rpx;
      border-radius: 20rpx;
      background: var(--bg-input);
      color: var(--text-secondary);
    }
  }
  .weather-tip { font-size: 24rpx; color: var(--color-warning); display: block; }
  .weather-more { font-size: 24rpx; color: var(--color-primary); margin-top: 8rpx; display: block; }
}

// Budget Bar
.budget-bar {
  margin: 0 24rpx 16rpx;
  .budget-items {
    display: flex;
    justify-content: space-around;
    .budget-item {
      text-align: center;
      .budget-val { font-size: 30rpx; font-weight: 700; color: var(--color-primary); display: block; }
      .budget-lbl { font-size: 22rpx; color: var(--text-tertiary); }
    }
  }
}

// Day Navigation
.day-nav-section {
  margin: 0 0 12rpx;
  position: sticky;
  top: calc(var(--status-bar-height, 44px) + 56rpx);
  z-index: 90;
  background: var(--bg-page);
}

.day-nav-scroll {
  white-space: nowrap;
}

.day-nav-inner {
  display: inline-flex;
  padding: 12rpx 24rpx;
  gap: 16rpx;
}

.day-nav-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 16rpx 24rpx;
  border-radius: 16rpx;
  background: var(--bg-card);
  border: 2rpx solid transparent;
  min-width: 120rpx;
  transition: all 0.3s ease;
  position: relative;

  .day-nav-label { font-size: 24rpx; font-weight: 700; color: var(--text-primary); }
  .day-nav-date { font-size: 20rpx; color: var(--text-tertiary); }
  .day-nav-city { font-size: 20rpx; color: var(--text-secondary); margin-top: 2rpx; }
  .day-nav-dot {
    position: absolute;
    bottom: -4rpx;
    width: 32rpx;
    height: 4rpx;
    border-radius: 2rpx;
    background: var(--color-primary);
  }

  &.active {
    border-color: var(--color-primary);
    background: rgba(74, 144, 217, 0.06);
  }
}

// ===== SIMPLE VIEW =====
.simple-day-card {
  margin: 0 24rpx 16rpx;
}

.simple-day-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.day-header-left {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.day-badge {
  font-size: 24rpx;
  font-weight: 700;
  color: var(--color-primary);
  background: rgba(74, 144, 217, 0.1);
  padding: 6rpx 16rpx;
  border-radius: 16rpx;

  &.large { font-size: 28rpx; padding: 8rpx 20rpx; }
}

.day-date-text {
  font-size: 26rpx;
  color: var(--text-secondary);
}

.day-date-text-large {
  font-size: 28rpx;
  color: var(--text-secondary);
  display: block;
}

.day-city-tag-lg {
  font-size: 24rpx;
  color: var(--text-tertiary);
  display: block;
  margin-top: 4rpx;
}

.day-header-right {
  display: flex;
  align-items: center;
  gap: 8rpx;
  .day-weather-icon { font-size: 32rpx; }
  .day-weather-temp { font-size: 24rpx; color: var(--text-secondary); }
}

.day-city-tag {
  font-size: 24rpx;
  color: var(--text-secondary);
  display: block;
  margin-bottom: 20rpx;
  padding: 8rpx 16rpx;
  background: var(--bg-input);
  border-radius: 12rpx;
  display: inline-block;
}

.day-highlights {
  margin-bottom: 20rpx;
}

.hl-section-title {
  font-size: 24rpx;
  font-weight: 700;
  color: var(--text-primary);
  display: block;
  margin-bottom: 14rpx;
}

.hl-grid {
  display: flex;
  flex-direction: column;
  gap: 10rpx;
}

.hl-card {
  display: flex;
  align-items: center;
  gap: 14rpx;
  padding: 14rpx 18rpx;
  background: var(--bg-input);
  border-radius: 14rpx;

  .hl-emoji { font-size: 36rpx; }
  .hl-info {
    flex: 1;
    .hl-name { font-size: 26rpx; color: var(--text-primary); font-weight: 500; display: block; }
    .hl-time { font-size: 22rpx; color: var(--text-tertiary); }
  }
}

// Meals in simple view
.day-meals {
  margin-bottom: 16rpx;
}

.meals-row {
  display: flex;
  gap: 10rpx;
  flex-wrap: wrap;
}

.meal-item {
  padding: 10rpx 18rpx;
  background: var(--bg-input);
  border-radius: 14rpx;
  display: flex;
  align-items: center;
  gap: 8rpx;

  .meal-type {
    font-size: 20rpx;
    color: var(--color-primary);
    font-weight: 600;
  }
  .meal-name { font-size: 24rpx; color: var(--text-primary); }
}

.day-budget-mini {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12rpx 16rpx;
  background: var(--bg-input);
  border-radius: 12rpx;
  margin-bottom: 12rpx;

  .db-label { font-size: 24rpx; color: var(--text-secondary); }
  .db-value { font-size: 28rpx; font-weight: 700; color: var(--color-primary); }
}

.view-detail-link {
  font-size: 24rpx;
  color: var(--color-primary);
  text-align: center;
  display: block;
  padding: 8rpx 0;
}

// ===== DETAILED VIEW =====
.detailed-day-card {
  margin: 0 24rpx 16rpx;
}

.detailed-day-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24rpx;
  .day-header-left { display: flex; align-items: flex-start; gap: 12rpx; }
  .day-header-extra {
    display: flex;
    flex-direction: column;
    align-items: center;
    .day-weather-large { font-size: 44rpx; }
    .day-temp-text { font-size: 22rpx; color: var(--text-tertiary); }
  }
}

// Timeline
.timeline {
  padding: 0 0 0 8rpx;
}

.timeline-item {
  display: flex;
  position: relative;
}

.tl-dot {
  width: 52rpx;
  height: 52rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  position: relative;
  z-index: 2;
  margin-top: 2rpx;

  &.food     { background: rgba(255, 107, 53, 0.15); }
  &.drink    { background: rgba(155, 89, 182, 0.15); }
  &.play     { background: rgba(52, 152, 219, 0.15); }
  &.enjoy    { background: rgba(46, 204, 113, 0.15); }
  &.transport{ background: rgba(149, 165, 166, 0.15); }
  &.hotel    { background: rgba(243, 156, 18, 0.15); }
  &.cultural { background: rgba(231, 76, 60, 0.15); }

  .tl-dot-emoji { font-size: 24rpx; }
}

.tl-connector {
  position: absolute;
  left: 25rpx;
  top: 54rpx;
  width: 3rpx;
  bottom: 0;
  background: var(--divider);
  z-index: 1;
}

.tl-content {
  margin-left: 16rpx;
  padding-bottom: 28rpx;
  flex: 1;
  min-width: 0;
}

.tl-time-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 10rpx;
}

.tl-time-badge {
  font-size: 22rpx;
  font-weight: 700;
  color: var(--text-inverse);
  background: var(--color-primary);
  padding: 4rpx 14rpx;
  border-radius: 14rpx;
}

.tl-duration {
  font-size: 20rpx;
  color: var(--text-tertiary);
}

.tl-cost-badge {
  font-size: 20rpx;
  color: var(--color-danger);
  font-weight: 600;
  background: rgba(255, 77, 79, 0.1);
  padding: 2rpx 10rpx;
  border-radius: 10rpx;
  margin-left: auto;
}

.tl-poi-card {
  background: var(--bg-input);
  border-radius: 16rpx;
  padding: 18rpx;
  border-left: 4rpx solid var(--color-primary);

  &.poi-type-food      { border-left-color: #FF6B35; }
  &.poi-type-drink     { border-left-color: #9B59B6; }
  &.poi-type-play      { border-left-color: #3498DB; }
  &.poi-type-enjoy     { border-left-color: #2ECC71; }
  &.poi-type-transport { border-left-color: #95A5A6; }
  &.poi-type-hotel     { border-left-color: #F39C12; }
}

.tl-poi-header {
  display: flex;
  align-items: center;
  gap: 10rpx;
  margin-bottom: 6rpx;
}

.tl-poi-name {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--text-primary);
  flex: 1;
}

.tl-type-tag {
  font-size: 20rpx;
  padding: 2rpx 12rpx;
  border-radius: 10rpx;
  background: var(--bg-glass);
  color: var(--text-tertiary);
  flex-shrink: 0;
}

.tl-poi-desc {
  font-size: 24rpx;
  color: var(--text-secondary);
  display: block;
  line-height: 1.5;
  margin-bottom: 8rpx;
}

.tl-poi-meta {
  display: flex;
  align-items: center;
  gap: 16rpx;
  .tl-poi-tip { font-size: 22rpx; color: var(--color-warning); }
  .tl-poi-rating { font-size: 22rpx; color: #FFB800; }
}

// Transport Row
.transport-row {
  display: flex;
  align-items: center;
  padding: 6rpx 0 10rpx 26rpx;
  margin-bottom: 4rpx;
}

.transport-line {
  width: 3rpx;
  height: 28rpx;
  background: var(--divider);
  border-radius: 2rpx;
  margin-right: 16rpx;
  border-style: dashed;
  border-width: 2rpx;
  border-color: var(--divider);
  background: transparent;
}

.transport-info {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 8rpx 16rpx;
  background: var(--bg-input);
  border-radius: 12rpx;

  .transport-icon { font-size: 22rpx; }
  .transport-text { font-size: 22rpx; color: var(--text-tertiary); }
}

.view-simple-link {
  font-size: 24rpx;
  color: var(--color-primary);
  text-align: center;
  display: block;
  padding: 20rpx 0;
}

// Section Cards
.section-card {
  margin: 16rpx 24rpx;
}

.section-card-title {
  font-size: 28rpx;
  font-weight: 700;
  color: var(--text-primary);
  display: block;
  margin-bottom: 20rpx;
}

// Meal Cards
.meal-cards {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.meal-card {
  padding: 18rpx 22rpx;
  border-radius: 16rpx;
  background: var(--bg-input);
  border-left: 4rpx solid var(--color-primary);

  &.meal-type-breakfast { border-left-color: #FFB800; }
  &.meal-type-lunch     { border-left-color: #FF6B35; }
  &.meal-type-dinner    { border-left-color: #9B59B6; }
  &.meal-type-snack     { border-left-color: #2ECC71; }
}

.meal-card-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 6rpx;
  .meal-card-type { font-size: 22rpx; font-weight: 700; color: var(--color-primary); }
  .meal-card-time { font-size: 20rpx; color: var(--text-tertiary); }
}

.meal-card-name {
  font-size: 28rpx;
  font-weight: 600;
  color: var(--text-primary);
  display: block;
  margin-bottom: 4rpx;
}

.meal-card-desc {
  font-size: 24rpx;
  color: var(--text-secondary);
  display: block;
  line-height: 1.4;
}

.meal-card-meta {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-top: 10rpx;
  .meal-cost { font-size: 24rpx; color: var(--color-danger); font-weight: 600; }
  .meal-rating { font-size: 24rpx; color: #FFB800; }
}

// Budget Breakdown
.budget-breakdown {
  .bb-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14rpx 0;
    border-bottom: 1px solid var(--divider);

    &:last-child { border-bottom: none; }
  }
  .bb-left {
    display: flex;
    align-items: center;
    gap: 12rpx;
    min-width: 120rpx;
    .bb-icon { font-size: 28rpx; }
    .bb-label { font-size: 24rpx; color: var(--text-secondary); }
  }
  .bb-right {
    flex: 1;
    display: flex;
    align-items: center;
    gap: 10rpx;
    padding-left: 16rpx;
    .bb-value { font-size: 24rpx; color: var(--text-primary); font-weight: 600; min-width: 72rpx; text-align: right; }
    .bb-bar-bg {
      flex: 1;
      height: 8rpx;
      background: var(--bg-input);
      border-radius: 4rpx;
      overflow: hidden;
      .bb-bar-fill {
        height: 100%;
        background: var(--btn-gradient);
        border-radius: 4rpx;
        transition: width 0.5s ease;
      }
    }
    .bb-percent { font-size: 20rpx; color: var(--text-tertiary); min-width: 48rpx; }
  }
}

// Fixed Bottom Bar
.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 12rpx;
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  background: var(--bg-glass-heavy);
  backdrop-filter: var(--blur-lg);
  -webkit-backdrop-filter: var(--blur-lg);
  border-top: 1px solid var(--divider);
  z-index: 200;
  transition: all 0.3s ease;
}

.action-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  padding: 22rpx 0;
  border-radius: 50rpx;
  border: none;
  font-size: 26rpx;
  font-weight: 600;
  transition: all 0.2s ease;

  .action-btn-icon { font-size: 24rpx; }
  .action-btn-text { font-size: 26rpx; }

  &.regenerate-btn {
    background: var(--bg-input);
    color: var(--text-primary);
  }
  &.save-btn {
    background: var(--bg-card);
    color: var(--color-primary);
    border: 2rpx solid var(--color-primary);
  }
  &.share-btn-primary {
    background: var(--btn-gradient);
    color: var(--text-inverse);
  }
}

// Empty State
.empty-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 70vh;
  padding: 48rpx;
  text-align: center;

  .empty-illustration {
    width: 180rpx;
    height: 180rpx;
    border-radius: 90rpx;
    background: var(--bg-input);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 32rpx;
    .empty-icon { font-size: 72rpx; }
  }
  .empty-text { font-size: 30rpx; font-weight: 600; color: var(--text-primary); margin-bottom: 12rpx; }
  .empty-sub { font-size: 26rpx; color: var(--text-tertiary); margin-bottom: 40rpx; }
}

// Regenerate Modal
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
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

.textarea-sm {
  min-height: 120rpx;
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
    background: rgba(74, 144, 217, 0.08);
    color: var(--color-primary);
    font-weight: 600;
  }
}

.days-stepper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32rpx;
  padding: 16rpx 0;

  .stepper-btn {
    width: 64rpx;
    height: 64rpx;
    border-radius: 50%;
    background: var(--bg-input);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 36rpx;
    color: var(--text-primary);
    font-weight: 500;
  }
  .stepper-value {
    font-size: 40rpx;
    font-weight: 800;
    color: var(--text-primary);
    min-width: 64rpx;
    text-align: center;
  }
}

.form-submit {
  width: 100%;
  margin-top: 16rpx;
}
</style>
