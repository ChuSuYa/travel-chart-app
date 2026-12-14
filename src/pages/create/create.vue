<template>
  <view class="create-page" :class="themeClass">
    <!-- ============ TOP NAVIGATION BAR ============ -->
    <view class="nav-bar" :style="{ paddingTop: statusBarHeight + 12 + 'rpx' }">
      <view class="nav-left" @click="handleBack">
        <view class="nav-back-icon">
          <text>‹</text>
        </view>
      </view>
      <text class="nav-title">创建行程</text>
      <view class="nav-right" />
    </view>

    <!-- ============ STEP PILLS ============ -->
    <view class="step-pills">
      <view
        v-for="(label, idx) in stepLabels"
        :key="idx"
        class="step-pill"
        :class="{
          done: currentStep > idx,
          current: currentStep === idx,
          future: currentStep < idx
        }"
      >
        <text class="pill-num">{{ currentStep > idx ? '✓' : idx + 1 }}</text>
        <text class="pill-label">{{ label }}</text>
        <view v-if="idx < stepLabels.length - 1" class="pill-line"
          :class="{ filled: currentStep > idx }" />
      </view>
    </view>

    <!-- ============ STEP CONTENT WRAPPER ============ -->
    <swiper
      class="step-swiper"
      :style="{ height: swiperHeight + 'px' }"
      :current="currentStep"
      :disable-touch="true"
      :duration="350"
      easing-function="easeInOutCubic"
    >
      <!-- ============ STEP 1: DESTINATION & DATES ============ -->
      <swiper-item class="step-item">
        <scroll-view class="step-scroll" scroll-y enhanced :show-scrollbar="false">
          <view class="step-content">
            <!-- Destination label -->
            <text class="step-heading">想去哪里？</text>
            <text class="step-desc">{{ isDemo ? '选择一个示例城市，体验 1 到 3 天的单城规划' : '选择一个或多个目的地，或直接描述你的想法' }}</text>

            <!-- City tag list -->
            <view class="city-tag-section">
              <scroll-view class="city-tag-scroll" scroll-x enhanced :show-scrollbar="false">
                <view class="city-tags">
                  <view
                    v-for="city in popularCities"
                    :key="city.name"
                    class="city-tag"
                    :class="{ selected: formData.destinations.includes(city.name) }"
                    @click="toggleCity(city.name)"
                  >
                    <text class="city-icon">{{ city.icon }}</text>
                    <text class="city-tag-text">{{ city.name }}</text>
                    <text v-if="formData.destinations.includes(city.name)" class="city-check">&#10003;</text>
                  </view>
                </view>
              </scroll-view>
            </view>

            <!-- Selected destinations preview -->
            <view v-if="formData.destinations.length > 0" class="selected-cities">
              <view
                v-for="city in formData.destinations"
                :key="city"
                class="selected-chip"
                @click="toggleCity(city)"
              >
                <text class="chip-icon">{{ popularCities.find(c => c.name === city)?.icon || '' }}</text>
                <text>{{ city }}</text>
                <text class="chip-close">&#10005;</text>
              </view>
            </view>

            <view v-if="pinnedPoi" class="pinned-poi">
              <text>已选景点：{{ pinnedPoi.name }}（第 1 天第一站）</text>
              <button class="remove-poi" @click="pinnedPoi = null">移除景点</button>
            </view>
            <!-- Free text input -->
            <view class="free-text-section" v-if="!isDemo">
              <textarea
                class="free-text-input"
                v-model="formData.freeText"
                placeholder="也可以自由描述，比如:带爸妈北京深度文化游4天3晚"
                :maxlength="500"
                auto-height
              />
              <text class="free-text-hint">{{ formData.freeText.length }}/500</text>
            </view>

            <view class="section-divider">
              <view class="divider-line" />
              <text class="divider-text">选择出行时间</text>
              <view class="divider-line" />
            </view>

            <!-- Date range section -->
            <text class="step-heading" style="font-size: 30rpx;">出行时间</text>

            <!-- Date pickers -->
            <view class="date-picker-row">
              <view class="date-picker-wrap" @click="openCalendar()">
                <view class="date-picker-item" style="flex:1;">
                  <text class="dp-icon">📅</text>
                  <text class="dp-value" :class="{ placeholder: !formData.dateRange[0] }">
                    {{ formData.dateRange[0] || '出发' }}
                  </text>
                </view>
                <text class="dp-arrow">➜</text>
                <view class="date-picker-item" style="flex:1;">
                  <text class="dp-value" :class="{ placeholder: !formData.dateRange[1] }">
                    {{ formData.dateRange[1] || '返程' }}
                  </text>
                </view>
              </view>
            </view>

            <!-- Date summary -->
            <view v-if="formData.dateRange[0] && formData.dateRange[1]" class="date-summary">
              <text class="date-summary-text">
                出行共 {{ dayCount }} 天行程
              </text>
            </view>
          </view>
          <view style="height: 160rpx;" />
        </scroll-view>
      </swiper-item>

      <!-- ============ STEP 2: TRAVELER COMPOSITION ============ -->
      <swiper-item class="step-item">
        <scroll-view class="step-scroll" scroll-y enhanced :show-scrollbar="false">
          <view class="step-content">
            <text class="step-heading">谁来旅行？</text>
            <text class="step-desc">告诉我们出行人员，为每个人定制体验</text>

            <!-- Traveler type toggles -->
            <view class="traveler-types">
              <!-- Children -->
              <view class="traveler-type-card">
                <view class="tt-left">
                  <text class="tt-icon">👶</text>
                  <view class="tt-info">
                    <text class="tt-name">儿童</text>
                    <text class="tt-age">0-6岁</text>
                  </view>
                </view>
                <view class="tt-counter">
                  <view class="counter-btn" @click="adjustTraveler('children', -1)">
                    <text class="counter-symbol">&#8722;</text>
                  </view>
                  <text class="counter-value">{{ formData.travelers.children }}</text>
                  <view class="counter-btn" @click="adjustTraveler('children', 1)">
                    <text class="counter-symbol">+</text>
                  </view>
                </view>
              </view>

              <!-- Child age groups -->
              <view v-if="formData.travelers.children > 0" class="child-age-groups">
                <text class="child-age-label">儿童年龄段</text>
                <view class="child-age-chips">
                  <view
                    v-for="age in childAgeGroups"
                    :key="age.value"
                    class="child-age-chip"
                    :class="{ selected: childAges.includes(age.value) }"
                    @click="toggleChildAge(age.value)"
                  >
                    <text>{{ age.label }}</text>
                  </view>
                </view>
              </view>

              <!-- Teens -->
              <view class="traveler-type-card">
                <view class="tt-left">
                  <text class="tt-icon">🧒</text>
                  <view class="tt-info">
                    <text class="tt-name">少年</text>
                    <text class="tt-age">7-17岁</text>
                  </view>
                </view>
                <view class="tt-counter">
                  <view class="counter-btn" @click="adjustTraveler('teens', -1)">
                    <text class="counter-symbol">&#8722;</text>
                  </view>
                  <text class="counter-value">{{ formData.travelers.teens }}</text>
                  <view class="counter-btn" @click="adjustTraveler('teens', 1)">
                    <text class="counter-symbol">+</text>
                  </view>
                </view>
              </view>

              <!-- Teen age groups -->
              <view v-if="formData.travelers.teens > 0" class="child-age-groups">
                <text class="child-age-label">少年年龄段</text>
                <view class="child-age-chips">
                  <view
                    v-for="age in teenAgeGroups"
                    :key="age.value"
                    class="child-age-chip"
                    :class="{ selected: teenAges.includes(age.value) }"
                    @click="toggleTeenAge(age.value)"
                  >
                    <text>{{ age.label }}</text>
                  </view>
                </view>
              </view>

              <!-- Adults -->
              <view class="traveler-type-card">
                <view class="tt-left">
                  <text class="tt-icon">🧑</text>
                  <view class="tt-info">
                    <text class="tt-name">成人</text>
                    <text class="tt-age">18岁以上</text>
                  </view>
                </view>
                <view class="tt-counter">
                  <view class="counter-btn" @click="adjustTraveler('adults', -1)">
                    <text class="counter-symbol">&#8722;</text>
                  </view>
                  <text class="counter-value">{{ formData.travelers.adults }}</text>
                  <view class="counter-btn" @click="adjustTraveler('adults', 1)">
                    <text class="counter-symbol">+</text>
                  </view>
                </view>
              </view>

              <!-- Seniors -->
              <view class="traveler-type-card">
                <view class="tt-left">
                  <text class="tt-icon">👴</text>
                  <view class="tt-info">
                    <text class="tt-name">老人</text>
                    <text class="tt-age">60岁以上</text>
                  </view>
                </view>
                <view class="tt-counter">
                  <view class="counter-btn" @click="adjustTraveler('seniors', -1)">
                    <text class="counter-symbol">&#8722;</text>
                  </view>
                  <text class="counter-value">{{ formData.travelers.seniors }}</text>
                  <view class="counter-btn" @click="adjustTraveler('seniors', 1)">
                    <text class="counter-symbol">+</text>
                  </view>
                </view>
              </view>
            </view>

            <view class="section-divider">
              <view class="divider-line" />
              <text class="divider-text">出行关系</text>
              <view class="divider-line" />
            </view>

            <!-- Relation tags -->
            <view class="relation-tags">
              <view
                v-for="rel in relationTags"
                :key="rel.value"
                class="relation-tag"
                :class="{ selected: formData.relationTags.includes(rel.value) }"
                @click="toggleRelation(rel.value)"
              >
                <text class="relation-icon">{{ rel.icon }}</text>
                <text class="relation-label">{{ rel.label }}</text>
              </view>
            </view>

            <!-- Summary -->
            <view v-if="hasTravelers" class="traveler-summary">
              <text class="summary-text">{{ travelerSummary }}</text>
            </view>
          </view>
          <view style="height: 160rpx;" />
        </scroll-view>
      </swiper-item>

      <!-- ============ STEP 3: PREFERENCES ============ -->
      <swiper-item class="step-item">
        <scroll-view class="step-scroll" scroll-y enhanced :show-scrollbar="false">
          <view class="step-content">
            <text class="step-heading">偏好设置</text>
            <text class="step-desc">定制你的专属旅行风格</text>

            <!-- ===== BUDGET ===== -->
            <view class="pref-section">
              <text class="pref-section-title">&#128176; 预算</text>
              <view class="budget-cards">
                <view
                  v-for="b in budgetOptions"
                  :key="b.level"
                  class="budget-card"
                  :class="{ selected: formData.budget.level === b.level }"
                  @click="formData.budget = { amount: b.amount, level: b.level }"
                >
                  <view class="budget-header">
                    <text class="budget-name">{{ b.label }}</text>
                    <text class="budget-icon">{{ b.icon }}</text>
                  </view>
                  <text class="budget-range">{{ b.range }}</text>
                  <text class="budget-desc">{{ b.desc }}</text>
                  <view v-if="formData.budget.level === b.level" class="budget-check">
                    <text>&#10003;</text>
                  </view>
                </view>
              </view>
            </view>

            <!-- ===== THEMES ===== -->
            <view class="pref-section">
              <text class="pref-section-title">&#127912; 旅行主题</text>
              <view class="theme-grid">
                <view
                  v-for="t in themeOptionsFull"
                  :key="t.value"
                  class="theme-card"
                  :class="{ selected: formData.themes.includes(t.value) }"
                  @click="toggleTheme(t.value)"
                >
                  <text class="theme-icon">{{ t.icon }}</text>
                  <text class="theme-name">{{ t.label }}</text>
                  <view v-if="formData.themes.includes(t.value)" class="theme-check-mark">
                    <text>&#10003;</text>
                  </view>
                </view>
              </view>
            </view>

            <!-- ===== ACTIVITIES ===== -->
            <view class="pref-section">
              <text class="pref-section-title">&#127917; 活动偏好</text>
              <view v-for="cat in activityCategories" :key="cat.key" class="activity-category">
                <text class="ac-title">{{ cat.icon }} {{ cat.label }}</text>
                <view class="ac-tags">
                  <view
                    v-for="item in cat.items"
                    :key="item.value"
                    class="ac-tag"
                    :class="{ selected: formData.activities[cat.key].includes(item.value) }"
                    @click="toggleActivity(cat.key, item.value)"
                  >
                    <text>{{ item.icon }} {{ item.label }}</text>
                  </view>
                </view>
              </view>
            </view>

            <!-- ===== PACE ===== -->
            <view class="pref-section">
              <text class="pref-section-title">&#128059; 旅行节奏</text>
              <view class="pace-cards">
                <view
                  v-for="p in paceOptionsFull"
                  :key="p.value"
                  class="pace-card"
                  :class="{ selected: formData.pace === p.value }"
                  @click="formData.pace = p.value"
                >
                  <text class="pace-icon">{{ p.icon }}</text>
                  <text class="pace-name">{{ p.label }}</text>
                  <text class="pace-desc">{{ p.desc }}</text>
                  <view v-if="formData.pace === p.value" class="pace-check">
                    <text>&#10003;</text>
                  </view>
                </view>
              </view>
            </view>

            <!-- ===== ACCOMMODATION ===== -->
            <view class="pref-section">
              <text class="pref-section-title">&#127968; 住宿偏好</text>
              <view class="accom-section">
                <text class="accom-label">住宿类型</text>
                <view class="accom-chips">
                  <view
                    v-for="a in accommodationTypesFull"
                    :key="a.value"
                    class="accom-chip"
                    :class="{ selected: formData.accommodation.type === a.value }"
                    @click="formData.accommodation.type = formData.accommodation.type === a.value ? '' : a.value"
                  >
                    <text>{{ a.icon }} {{ a.label }}</text>
                  </view>
                </view>
              </view>
              <view class="accom-section" style="margin-top: 20rpx;">
                <text class="accom-label">位置偏好</text>
                <view class="accom-chips">
                  <view
                    v-for="l in accommodationLocationsFull"
                    :key="l.value"
                    class="accom-chip"
                    :class="{ selected: formData.accommodation.location === l.value }"
                    @click="formData.accommodation.location = formData.accommodation.location === l.value ? '' : l.value"
                  >
                    <text>{{ l.icon }} {{ l.label }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
          <view style="height: 160rpx;" />
        </scroll-view>
      </swiper-item>

      <!-- ============ STEP 4: GENERATE & LOADING ============ -->
      <swiper-item class="step-item">
        <scroll-view class="step-scroll" scroll-y enhanced :show-scrollbar="false">
          <view class="step-content">
            <!-- Review summary -->
            <text class="step-heading">确认信息</text>
            <text class="step-desc">{{ isDemo ? '示例路线按城市、天数和节奏生成；其他偏好不影响本次试用结果。' : '检查你的旅行偏好，确认后开始生成' }}</text>

            <!-- Summary card -->
            <view class="review-card" v-if="!isGenerating">
              <view class="review-section">
                <text class="review-label">目的地</text>
                <text class="review-value">{{ formData.destinations.join('、') || '未选择' }}</text>
              </view>
              <view v-if="pinnedPoi" class="review-section">
                <text class="review-label">第 1 天第一站</text>
                <text class="review-value">{{ pinnedPoi.name }}</text>
              </view>
              <view class="review-section">
                <text class="review-label">日期</text>
                <text class="review-value">
                  {{ formData.dateRange[0] && formData.dateRange[1] ? formData.dateRange[0] + ' 至 ' + formData.dateRange[1] + ' (' + dayCount + '天)' : '未选择' }}
                </text>
              </view>
              <view class="review-section">
                <text class="review-label">出行人员</text>
                <text class="review-value">{{ travelerSummary }}</text>
              </view>
              <view class="review-section">
                <text class="review-label">预算</text>
                <text class="review-value">{{ formData.budget.level || '未选择' }}</text>
              </view>
              <view class="review-section">
                <text class="review-label">主题</text>
                <text class="review-value">{{ formData.themes.join('、') || '未选择' }}</text>
              </view>
              <view class="review-section">
                <text class="review-label">节奏</text>
                <text class="review-value">{{ paceOptionsFull.find(p => p.value === formData.pace)?.label || '未选择' }}</text>
              </view>
              <view v-if="formData.freeText" class="review-section">
                <text class="review-label">自由描述</text>
                <text class="review-value free-text-review">{{ formData.freeText }}</text>
              </view>
            </view>

            <!-- Generating state -->
            <view v-if="isGenerating" class="generating-section">
              <view class="gen-animation">
                <view class="gen-particle-ring">
                  <view class="gen-particle gp1" />
                  <view class="gen-particle gp2" />
                  <view class="gen-particle gp3" />
                  <view class="gen-particle gp4" />
                  <view class="gen-particle gp5" />
                  <view class="gen-particle gp6" />
                </view>
                <text class="gen-icon">&#9992;&#65039;</text>
              </view>
              <text class="gen-slogan">{{ currentGenSlogan }}</text>
              <text class="gen-subtitle">{{ isDemo ? '正在整理示例行程…' : 'AI 正在为你智能规划行程...' }}</text>
              <view class="gen-progress-bar">
                <view class="gen-progress-fill" :style="{ width: genProgress + '%' }" />
              </view>
              <text class="gen-tip">预计还需 {{ genRemainSeconds }} 秒</text>
            </view>

            <!-- Error state -->
            <view v-if="genError" class="gen-error">
              <text class="error-icon">&#9888;&#65039;</text>
              <text class="error-text">{{ genError }}</text>
              <view class="retry-btn" @click="generatePlan">
                <text>重试</text>
              </view>
            </view>

            <!-- Generate button -->
            <view v-if="!isGenerating && !genError" class="generate-btn-wrap">
              <view class="generate-btn" @click="generatePlan">
                <text class="generate-icon">&#10024;</text>
                <text class="generate-text">生成行程</text>
              </view>
            </view>
          </view>
          <view style="height: 200rpx;" />
        </scroll-view>
      </swiper-item>
    </swiper>

    <!-- ============ CUSTOM CALENDAR MODAL ============ -->
    <view class="calendar-overlay" v-if="showCalendar" @click="closeCalendar">
      <view class="calendar-modal" @click.stop>
        <view class="cal-header">
          <text class="cal-nav" @click="prevMonth">‹</text>
          <text class="cal-title">{{ calYear }}年{{ calMonth }}月</text>
          <text class="cal-nav" @click="nextMonth">›</text>
        </view>
        <view class="cal-weekdays">
          <text v-for="d in weekdays" :key="d" class="cal-weekday">{{ d }}</text>
        </view>
        <view class="cal-days">
          <view v-for="(day, idx) in calDays" :key="idx" class="cal-day"
            :class="{
              empty: !day,
              today: day && day === calToday && calMonth === todayMonth && calYear === todayYear,
              selected: day && (calTempStart === formatDate(calYear, calMonth, day) || calTempEnd === formatDate(calYear, calMonth, day)),
              inRange: day && isInRange(day)
            }"
            @click="selectDay(day)"
          >
            <text v-if="day" class="cal-day-text">{{ day }}</text>
          </view>
        </view>
        <view class="cal-tip" v-if="calRangeWarning">{{ calRangeWarning }}</view>
        <view class="cal-tip" v-else-if="isDemo">试用版支持 1 到 3 天，只选一天可直接确认。</view>
        <view class="cal-tip" v-else-if="calTempStart && !calTempEnd">请选择返程日期</view>
        <view class="cal-footer">
          <text class="cal-btn cal-cancel" @click="closeCalendar">取消</text>
          <text class="cal-btn cal-confirm" @click="confirmCalendar">确认</text>
        </view>
      </view>
    </view>

    <!-- ============ CUSTOM ALERT MODAL ============ -->
    <view class="calendar-overlay" v-if="showAlert" @click="showAlert = false">
      <view class="alert-modal" @click.stop>
        <view class="alert-icon-wrap">
          <text class="alert-icon">⚠️</text>
        </view>
        <text class="alert-title">缺少必填信息</text>
        <text class="alert-desc">请至少选择一个目的地，或填写自由描述</text>
        <view class="alert-footer">
          <text class="alert-btn" @click="showAlert = false">我知道了</text>
        </view>
      </view>
    </view>

    <!-- ============ FIXED BOTTOM ACTIONS ============ -->
    <view class="bottom-actions" v-if="!isGenerating">
      <view v-if="currentStep > 0" class="btn-back" @click="prevStep">
        <text>上一步</text>
      </view>
      <view v-if="currentStep < 3" class="btn-next" @click="nextStep">
        <text>{{ currentStep === 2 ? '确认并继续' : '下一步' }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { useThemeStore } from '@/store/theme.js'
import { isDemo, planAPI } from '@/utils/api.js'
import { demoCalendarSpan, demoMaxDays, getDemoPoi } from '@/utils/demo-api.js'

const themeStore = useThemeStore()
const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')

// ============ STATE ============
const statusBarHeight = ref(44)
const swiperHeight = ref(600)
const currentStep = ref(0)
const pinnedPoi = ref(null)
const isGenerating = ref(false)
const genProgress = ref(0)
const genError = ref('')
const genSloganIndex = ref(0)
let genTimer = null
let sloganTimer = null

const stepLabels = ['目的地', '出行人员', '偏好设置', '确认生成']

const genSlogans = isDemo ? ['准备示例路线…'] : [
  '世界那么大，我们帮你规划...',
  'AI 正在分析最佳路线...',
  '正在匹配你的出行偏好...',
  '天气数据加载中...',
  '美食、景点一站式搞定...',
  '正在优化每日行程安排...',
  '为你推荐特色体验...',
  '即将呈现精彩旅程...'
]

const currentGenSlogan = computed(() => genSlogans[genSloganIndex.value])
const genRemainSeconds = computed(() => Math.max(1, Math.ceil((100 - genProgress.value) / 20)))

// ============ FORM DATA ============
const formData = reactive({
  destinations: [],
  freeText: '',
  dateRange: ['', ''],
  travelers: {
    adults: isDemo ? 1 : 0,
    children: 0,
    teens: 0,
    seniors: 0
  },
  relationTags: [],
  budget: { amount: 7500, level: '舒适享受' },
  themes: [],
  activities: {
    eat: [],
    drink: [],
    play: [],
    fun: []
  },
  pace: 'relaxed',
  accommodation: {
    type: '',
    location: ''
  }
})

const childAgeGroups = [
  { label: '0-2岁', value: '0-2' },
  { label: '3-6岁', value: '3-6' }
]
const teenAgeGroups = [
  { label: '7-12岁', value: '7-12' },
  { label: '13-17岁', value: '13-17' }
]
const childAges = ref([])
const teenAges = ref([])

// ============ OPTIONS ============
const popularCities = isDemo ? [
  { name: '青岛', icon: '🌊' }, { name: '杭州', icon: '🍃' }, { name: '成都', icon: '🐼' }
] : [
  { name: '北京', icon: '🏛️' },
  { name: '上海', icon: '🌃' },
  { name: '杭州', icon: '🏞️' },
  { name: '成都', icon: '🐼' },
  { name: '西安', icon: '🏯' },
  { name: '大理', icon: '☁️' },
  { name: '三亚', icon: '🏖️' },
  { name: '重庆', icon: '🌆' },
  { name: '厦门', icon: '🏝️' },
  { name: '桂林', icon: '⛰️' },
  { name: '青岛', icon: '🍺' },
  { name: '哈尔滨', icon: '❄️' }
]

const dayOptions = [1, 2, 3, 4, 5, 7, 10, 14]

const relationTags = [
  { label: '情侣', value: 'couple', icon: '💑' },
  { label: '亲子', value: 'parent-child', icon: '👶' },
  { label: '闺蜜', value: 'bestie', icon: '🤝' },
  { label: '独行', value: 'solo', icon: '🧑' },
  { label: '带父母', value: 'with-parents', icon: '👪' },
  { label: '朋友结伴', value: 'friends', icon: '👫' }
]

const budgetOptions = [
  { level: '经济实惠', label: '经济实惠', icon: '💰', range: '3000-5000/人', desc: '高性价比玩法', amount: 4000 },
  { level: '舒适享受', label: '舒适享受', icon: '⭐', range: '5000-10000/人', desc: '品质出行体验', amount: 7500 },
  { level: '轻奢体验', label: '轻奢体验', icon: '💎', range: '10000-20000/人', desc: '精致小众路线', amount: 15000 },
  { level: '奢华定制', label: '奢华定制', icon: '👑', range: '20000+/人', desc: '顶级专属服务', amount: 25000 }
]

const themeOptionsFull = [
  { label: '蜜月浪漫', value: '蜜月浪漫', icon: '🌹' },
  { label: '历史人文', value: '历史人文', icon: '🏯' },
  { label: '户外探险', value: '户外探险', icon: '⛰️' },
  { label: '美食之旅', value: '美食之旅', icon: '🍜' },
  { label: '网红打卡', value: '网红打卡', icon: '📸' },
  { label: '亲子乐园', value: '亲子乐园', icon: '🎾' },
  { label: '疗愈放松', value: '疗愈放松', icon: '🧘' },
  { label: '城市漫游', value: '城市漫游', icon: '🚶' }
]

const activityCategories = [
  {
    key: 'eat',
    label: '吃',
    icon: '🍽️',
    items: [
      { label: '米其林精致', value: '米其林精致', icon: '⭐' },
      { label: '街头小吃', value: '街头小吃', icon: '🌭' },
      { label: '当地菜市场', value: '当地菜市场', icon: '🥦' },
      { label: '素食轻食', value: '素食轻食', icon: '🥗' }
    ]
  },
  {
    key: 'drink',
    label: '喝',
    icon: '🍸',
    items: [
      { label: '精酿酒吧', value: '精酿酒吧', icon: '🍺' },
      { label: '特色咖啡馆', value: '特色咖啡馆', icon: '☕' },
      { label: '当地茶馆', value: '当地茶馆', icon: '🍵' },
      { label: '夜店派对', value: '夜店派对', icon: '🎉' }
    ]
  },
  {
    key: 'play',
    label: '玩',
    icon: '🎯',
    items: [
      { label: '博物馆展览', value: '博物馆展览', icon: '🏛️' },
      { label: '潜水冲浪', value: '潜水冲浪', icon: '🌊' },
      { label: '徒步登山', value: '徒步登山', icon: '🥾' },
      { label: '演出音乐会', value: '演出音乐会', icon: '🎵' },
      { label: '手作工坊', value: '手作工坊', icon: '🎨' },
      { label: '跳伞滑翔', value: '跳伞滑翔', icon: '🪂' }
    ]
  },
  {
    key: 'fun',
    label: '乐',
    icon: '🎲',
    items: [
      { label: 'SPA按摩', value: 'SPA按摩', icon: '💆' },
      { label: '购物血拼', value: '购物血拼', icon: '🛍️' },
      { label: '旅拍写真', value: '旅拍写真', icon: '📷' },
      { label: 'Citywalk', value: 'Citywalk', icon: '🚶‍♂️' }
    ]
  }
]

const paceOptionsFull = [
  { label: '轻松慢游', value: 'relaxed', icon: '🐢', desc: '每天1-3个景点' },
  { label: '充实紧凑', value: 'compact', icon: '🐯', desc: '每天3-5个景点' },
  { label: '极限打卡', value: 'extreme', icon: '🚀', desc: '每天5个以上景点' }
]

const accommodationTypesFull = [
  { label: '酒店', value: '酒店', icon: '🏨' },
  { label: '民宿', value: '民宿', icon: '🏡' },
  { label: '青年旅舍', value: '青年旅舍', icon: '🏪' }
]

const accommodationLocationsFull = [
  { label: '市中心', value: '市中心', icon: '🏙️' },
  { label: '景区旁', value: '景区旁', icon: '🏝️' },
  { label: '交通枢纽', value: '交通枢纽', icon: '🚆' }
]

// ============ COMPUTED ============
// ============ CALENDAR STATE ============
const showCalendar = ref(false)
const showAlert = ref(false)
const calYear = ref(2026)
const calMonth = ref(7)
const calTempStart = ref('')
const calTempEnd = ref('')
const calRangeWarning = ref('')
const weekdays = ['日', '一', '二', '三', '四', '五', '六']
const now = new Date()
const todayYear = now.getFullYear()
const todayMonth = now.getMonth() + 1
const calToday = now.getDate()

const calDays = computed(() => {
  const days = []
  const firstDay = new Date(calYear.value, calMonth.value - 1, 1).getDay()
  const daysInMonth = new Date(calYear.value, calMonth.value, 0).getDate()
  for (let i = 0; i < firstDay; i++) days.push(null)
  for (let d = 1; d <= daysInMonth; d++) days.push(d)
  return days
})

function openCalendar() {
  calYear.value = todayYear
  calMonth.value = todayMonth
  calTempStart.value = formData.dateRange[0] || ''
  calTempEnd.value = formData.dateRange[1] || ''
  calRangeWarning.value = ''
  showCalendar.value = true
}

function formatDate(y, m, d) {
  return y + '-' + String(m).padStart(2,'0') + '-' + String(d).padStart(2,'0')
}

function selectDay(day) {
  if (!day) return
  const clicked = formatDate(calYear.value, calMonth.value, day)
  calRangeWarning.value = ''
  if (!calTempStart.value || (calTempStart.value && calTempEnd.value)) {
    calTempStart.value = clicked
    calTempEnd.value = ''
  } else {
    if (clicked < calTempStart.value) {
      calTempStart.value = clicked
      calTempEnd.value = ''
    } else if (isDemo && demoCalendarSpan(calTempStart.value, clicked) > demoMaxDays) {
      calRangeWarning.value = '试用版最多 3 天，请选择更早的返程日期。'
    } else {
      calTempEnd.value = clicked
    }
  }
}

function confirmCalendar() {
  if (calRangeWarning.value) return
  if (calTempStart.value) {
    formData.dateRange[0] = calTempStart.value
    formData.dateRange[1] = calTempEnd.value || (isDemo ? calTempStart.value : '')
  }
  showCalendar.value = false
}

function isInRange(day) {
  if (!day || !calTempStart.value || !calTempEnd.value) return false
  const d = formatDate(calYear.value, calMonth.value, day)
  return d > calTempStart.value && d < calTempEnd.value
}

function closeCalendar() {
  showCalendar.value = false
  calTempStart.value = ''
  calTempEnd.value = ''
}

function prevMonth() {
  if (calMonth.value === 1) {
    calMonth.value = 12
    calYear.value--
  } else {
    calMonth.value--
  }
}

function nextMonth() {
  if (calMonth.value === 12) {
    calMonth.value = 1
    calYear.value++
  } else {
    calMonth.value++
  }
}

const dayCount = computed(() => {
  if (!formData.dateRange[0] || !formData.dateRange[1]) return 0
  const start = new Date(formData.dateRange[0])
  const end = new Date(formData.dateRange[1])
  return Math.max(1, Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1)
})

const hasTravelers = computed(() => {
  return formData.travelers.adults > 0 || formData.travelers.children > 0 || formData.travelers.teens > 0 || formData.travelers.seniors > 0
})

const travelerSummary = computed(() => {
  const parts = []
  if (formData.travelers.adults > 0) parts.push(formData.travelers.adults + '成人')
  if (formData.travelers.children > 0) {
    let str = formData.travelers.children + '儿童'
    if (childAges.value.length > 0) str += '(' + childAges.value.join('、') + '岁)'
    parts.push(str)
  }
  if (formData.travelers.teens > 0) {
    let str = formData.travelers.teens + '少年'
    if (teenAges.value.length > 0) str += '(' + teenAges.value.join('、') + '岁)'
    parts.push(str)
  }
  if (formData.travelers.seniors > 0) parts.push(formData.travelers.seniors + '老人')
  const rels = formData.relationTags.map(v => relationTags.find(r => r.value === v)?.label).filter(Boolean)
  if (rels.length > 0) parts.push(rels.join('、') + '出行')
  return parts.join(' + ')
})

// ============ METHODS ============

// Step navigation
function nextStep() {
  if (currentStep.value < 3) {
    currentStep.value++
  }
}

function prevStep() {
  if (currentStep.value > 0) {
    currentStep.value--
  }
}

function handleBack() {
  if (currentStep.value > 0) {
    prevStep()
  } else {
    const from = uni.getStorageSync('create_from') || ''
    uni.removeStorageSync('create_from')
    if (from === 'trips') {
      uni.switchTab({ url: '/pages/trips/trips' })
    } else {
      uni.navigateBack()
    }
  }
}

// Step 1: Cities
function toggleCity(city) {
  if (isDemo) {
    formData.destinations = formData.destinations[0] === city ? [] : [city]
    if (pinnedPoi.value?.city !== formData.destinations[0]) pinnedPoi.value = null
    return
  }
  const idx = formData.destinations.indexOf(city)
  if (idx >= 0) {
    formData.destinations.splice(idx, 1)
  } else {
    formData.destinations.push(city)
  }
}

// Step 1: Days
function selectDays(days) {
  const start = new Date()
  const end = new Date()
  end.setDate(end.getDate() + days - 1)
  formData.dateRange = [formatDateStr(start), formatDateStr(end)]
}

function formatDateStr(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return y + '-' + m + '-' + d
}

function onDateChange(type, value) {
  if (type === 'start') {
    formData.dateRange[0] = value
    if (formData.dateRange[1] && formData.dateRange[1] < value) {
      formData.dateRange[1] = ''
    }
  } else {
    if (formData.dateRange[0] && value < formData.dateRange[0]) {
      uni.showToast({ title: '结束日期不能早于开始日期', icon: 'none' })
      return
    }
    formData.dateRange[1] = value
  }
}

// Step 2: Traveler adjustment
function adjustTraveler(type, delta) {
  const newVal = formData.travelers[type] + delta
  if (newVal < 0) return
  if (type === 'adults' && newVal < 1) return
  formData.travelers[type] = newVal
  if (type === 'children' && newVal === 0) {
    childAges.value = []
  }
  if (type === 'teens' && newVal === 0) {
    teenAges.value = []
  }
}

function toggleRelation(value) {
  const idx = formData.relationTags.indexOf(value)
  if (idx >= 0) {
    formData.relationTags.splice(idx, 1)
  } else {
    formData.relationTags.push(value)
  }
}

function toggleChildAge(age) {
  const idx = childAges.value.indexOf(age)
  if (idx >= 0) {
    childAges.value.splice(idx, 1)
  } else {
    childAges.value.push(age)
  }
}
function toggleTeenAge(age) {
  const idx = teenAges.value.indexOf(age)
  if (idx >= 0) {
    teenAges.value.splice(idx, 1)
  } else {
    teenAges.value.push(age)
  }
}

// Step 3: Preferences
function toggleTheme(theme) {
  const idx = formData.themes.indexOf(theme)
  if (idx >= 0) {
    formData.themes.splice(idx, 1)
  } else {
    formData.themes.push(theme)
  }
}

function toggleActivity(category, item) {
  const arr = formData.activities[category]
  const idx = arr.indexOf(item)
  if (idx >= 0) {
    arr.splice(idx, 1)
  } else {
    arr.push(item)
  }
}

// Step 4: Generate
function buildRequestPayload() {
  const payload = {
    destinations: formData.destinations,
    dateRange: formData.dateRange.filter(d => d),
    travelers: { ...formData.travelers },
    relationTags: [...formData.relationTags],
    budget: { ...formData.budget },
    themes: [...formData.themes],
    activities: {
      eat: [...formData.activities.eat],
      drink: [...formData.activities.drink],
      play: [...formData.activities.play],
      fun: [...formData.activities.fun]
    },
    pace: formData.pace,
    accommodation: { ...formData.accommodation }
  }

  if (isDemo && pinnedPoi.value) payload.pinnedPoiId = pinnedPoi.value.id

  // Include child ages if any
  if (childAges.value.length > 0) {
    payload.childAges = [...childAges.value]
  }

  // Include free text if provided
  if (formData.freeText.trim()) {
    payload.freeText = formData.freeText.trim()
  }

  return payload
}

async function generatePlan() {
  // Validate required fields
  if (formData.destinations.length === 0 && !formData.freeText.trim()) {
    showAlert.value = true
    return
  }

  isGenerating.value = true
  genError.value = ''
  genProgress.value = 0

  // Start progress animation
  startGenAnimation()

  try {
    const payload = buildRequestPayload()

    // If only free text provided and no structured data, use free text endpoint
    let result
    if (formData.freeText.trim() && formData.destinations.length === 0 && !formData.dateRange[0]) {
      result = await planAPI.generatePlanFromFreeText(formData.freeText.trim())
    } else {
      result = await planAPI.generatePlan(payload)
    }

    stopGenAnimation()
    genProgress.value = 100

    // Short delay to show completion
    setTimeout(() => {
      isGenerating.value = false
      if (result && result.planId) {
        uni.redirectTo({ url: '/pages/plan/plan?planId=' + result.planId })
      } else if (result && result.id) {
        uni.redirectTo({ url: '/pages/plan/plan?planId=' + result.id })
      } else {
        uni.redirectTo({ url: '/pages/plan/plan' })
      }
    }, 500)
  } catch (e) {
    stopGenAnimation()
    isGenerating.value = false
    genError.value = e.message || '生成失败，请检查网络后重试'
    genProgress.value = 0
    uni.showToast({ title: genError.value, icon: 'none' })
  }
}

function startGenAnimation() {
  genTimer = setInterval(() => {
    if (genProgress.value < 90) {
      genProgress.value += Math.random() * 12 + 3
      if (genProgress.value > 90) genProgress.value = 90
    }
  }, 400)

  sloganTimer = setInterval(() => {
    genSloganIndex.value = (genSloganIndex.value + 1) % genSlogans.length
  }, 2000)
}

function stopGenAnimation() {
  if (genTimer) {
    clearInterval(genTimer)
    genTimer = null
  }
  if (sloganTimer) {
    clearInterval(sloganTimer)
    sloganTimer = null
  }
}

// ============ LIFECYCLE ============
onMounted(() => {
  if (isDemo) selectDays(2)
  const systemInfo = uni.getSystemInfoSync()
  statusBarHeight.value = systemInfo.statusBarHeight || 44

  // Calculate swiper height: fill remaining space after nav + progress + bottom
  const navPx = statusBarHeight.value + uni.upx2px(12 + 80)
  const progressPx = uni.upx2px(100)
  const bottomPx = uni.upx2px(130)
  swiperHeight.value = systemInfo.windowHeight - navPx - progressPx - bottomPx

  // Read route params
  // Check pre-filled params from index page
  const pages = getCurrentPages()
  if (pages.length > 0) {
    const currentPage = pages[pages.length - 1]
    const options = currentPage?.$page?.options || currentPage?.options || {}

    // Pre-fill destination from category tap
    if (options.destination) {
      try {
        const dests = JSON.parse(decodeURIComponent(options.destination))
        if (Array.isArray(dests)) {
          formData.destinations = dests
        }
      } catch {
        formData.destinations = [options.destination]
      }
    }
    if (isDemo && options.demoPoiId) {
      const poi = getDemoPoi(options.demoPoiId)
      if (poi) {
        pinnedPoi.value = poi
        formData.destinations = [poi.city]
      }
    }
    if (options.theme) {
      formData.themes = [options.theme]
    }
    if (options.days) {
      const d = parseInt(options.days)
      if (d > 0) selectDays(d)
    }
  }
})

onBeforeUnmount(() => {
  stopGenAnimation()
})
</script>

<style lang="scss" scoped>
.pinned-poi {
  display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: space-between;
  padding: 12px; margin: 12px 0; border-radius: 10px;
  color: var(--text-primary); background: var(--bg-input); font-size: 14px;
}
.remove-poi {
  margin: 0; padding: 0 12px; min-height: 40px; line-height: 40px;
  color: var(--text-link); background: var(--bg-card-solid); font-size: 14px;
}

.create-page {
  min-height: 100vh;
  background: var(--bg-page);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

/* ===== NAV BAR ===== */
.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 32rpx 20rpx;
  background: var(--bg-glass-heavy);
  backdrop-filter: var(--blur-lg);
  -webkit-backdrop-filter: var(--blur-lg);
  position: sticky;
  top: 0;
  z-index: 100;
}
.nav-left {
  width: 100rpx;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}
.nav-right {
  width: 80rpx;
}
.nav-back-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 72rpx;
  height: 72rpx;
  margin-left: -16rpx;
  text {
    font-size: 48rpx;
    color: var(--text-primary);
    font-weight: 500;
    line-height: 1;
  }
}
.nav-title {
  font-size: 34rpx;
  font-weight: 700;
  color: var(--text-primary);
}

/* ===== STEP PILLS ===== */
.step-pills {
  display: flex;
  align-items: center;
  padding: 16rpx 28rpx 12rpx;
  background: var(--bg-glass-heavy);
  backdrop-filter: var(--blur-lg);
  -webkit-backdrop-filter: var(--blur-lg);
  overflow-x: auto;
  gap: 0;
}
.step-pill {
  display: flex;
  align-items: center;
  gap: 8rpx;
  flex-shrink: 0;
}
.pill-num {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38rpx;
  height: 38rpx;
  border-radius: 50%;
  font-size: 20rpx;
  font-weight: 700;
  transition: all 0.3s ease;
  flex-shrink: 0;
}
.step-pill.future .pill-num {
  background: var(--bg-card);
  border: 2rpx solid var(--border-color);
  color: var(--text-tertiary);
}
.step-pill.current .pill-num {
  background: linear-gradient(135deg, #FF8C42, #FF6B35);
  color: #fff;
  box-shadow: 0 3rpx 10rpx rgba(255, 107, 53, 0.35);
}
.step-pill.done .pill-num {
  background: linear-gradient(135deg, #FF8C42, #FF6B35);
  color: #fff;
  font-size: 18rpx;
}
.pill-label {
  font-size: 22rpx;
  font-weight: 500;
  white-space: nowrap;
  transition: color 0.3s ease;
}
.step-pill.future .pill-label { color: var(--text-tertiary); }
.step-pill.current .pill-label { color: #FF8C42; font-weight: 700; }
.step-pill.done .pill-label { color: var(--text-secondary); }
.pill-line {
  width: 32rpx;
  height: 3rpx;
  background: var(--divider);
  margin: 0 6rpx;
  transition: background 0.3s ease;
  flex-shrink: 0;
}
.pill-line.filled { background: #FF8C42; }

/* ===== STEP SWIPER ===== */
.step-swiper {
  width: 100%;
  overflow: hidden;
}
.step-item {
  height: 100%;
}
.step-scroll {
  height: 100%;
}
.step-content {
  padding: 24rpx 28rpx;
}

/* ===== STEP HEADINGS ===== */
.step-heading {
  display: block;
  font-size: 38rpx;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 8rpx;
}
.step-desc {
  display: block;
  font-size: 26rpx;
  color: var(--text-tertiary);
  margin-bottom: 32rpx;
}

/* ===== CITY TAGS (Step 1) ===== */
.city-tag-section {
  margin-bottom: 24rpx;
}
.city-tag-scroll {
  white-space: nowrap;
  width: 100%;
}
.city-tags {
  display: inline-flex;
  gap: 16rpx;
  padding: 4rpx 0;
}
.city-tag {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 16rpx 28rpx;
  border-radius: 36rpx;
  background: var(--bg-card);
  border: 2rpx solid var(--border-color);
  transition: all 0.25s ease;
  white-space: nowrap;
  .city-icon {
    font-size: 28rpx;
    margin-right: 4rpx;
  }
  .city-tag-text {
    font-size: 26rpx;
    color: var(--text-primary);
    font-weight: 500;
  }
  .city-check {
    font-size: 20rpx;
    color: #fff;
  }
}
.city-tag.selected {
  background: linear-gradient(135deg, #FF8C42, #FF6B35);
  border-color: #FF8C42;
  .city-tag-text {
    color: #fff;
  }
}

/* Selected cities chips */
.selected-cities {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 28rpx;
}
.selected-chip {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 10rpx 20rpx;
  border-radius: 24rpx;
  background: rgba(255, 140, 66, 0.1);
  border: 1px solid rgba(255, 140, 66, 0.3);
  font-size: 24rpx;
  color: #FF8C42;
  font-weight: 500;
  .chip-icon {
    font-size: 22rpx;
    margin-right: 4rpx;
  }
  .chip-close {
    font-size: 18rpx;
    color: #FF8C42;
    opacity: 0.7;
  }
}

/* Free text input */
.free-text-section {
  position: relative;
  margin-bottom: 32rpx;
}
.free-text-input {
  width: 100%;
  min-height: 140rpx;
  background: var(--bg-input);
  border: 2rpx solid var(--border-color);
  border-radius: 20rpx;
  padding: 24rpx;
  font-size: 28rpx;
  color: var(--text-primary);
  box-sizing: border-box;
  line-height: 1.6;
  transition: border-color 0.3s ease;
}
.free-text-input:focus {
  border-color: #FF8C42;
}
.free-text-hint {
  position: absolute;
  right: 24rpx;
  bottom: 16rpx;
  font-size: 22rpx;
  color: var(--text-tertiary);
}

/* Section divider */
.section-divider {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin: 32rpx 0 28rpx;
}
.divider-line {
  flex: 1;
  height: 2rpx;
  background: var(--divider);
}
.divider-text {
  font-size: 24rpx;
  color: var(--text-tertiary);
  white-space: nowrap;
}

/* Date picker row */
.date-picker-row {
  margin-bottom: 24rpx;
}
.date-picker-wrap {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex: 1;
  min-width: 0;
  background: var(--bg-card);
  border: 2rpx solid var(--border-color);
  border-radius: 20rpx;
  padding: 16rpx 20rpx;
}
.date-picker-item {
  display: flex;
  align-items: center;
  gap: 10rpx;
  padding: 20rpx 24rpx;
  background: var(--bg-card);
  border: 2rpx solid var(--border-color);
  border-radius: 20rpx;
  transition: all 0.25s ease;
}
.date-picker-item:active {
  border-color: #FF8C42;
}
.dp-icon {
  font-size: 32rpx;
}
.dp-label {
  font-size: 24rpx;
  color: var(--text-tertiary);
}
.dp-value {
  flex: 1;
  font-size: 26rpx;
  font-weight: 600;
  color: var(--text-primary);
  text-align: right;
}
.dp-value.placeholder {
  color: var(--text-tertiary);
  font-weight: 400;
}
.dp-arrow {
  font-size: 28rpx;
  color: var(--text-tertiary);
  flex-shrink: 0;
}

.date-summary {
  padding: 12rpx 0;
}
.date-summary-text {
  font-size: 28rpx;
  color: #FF8C42;
  font-weight: 600;
}

/* ===== TRAVELER TYPES (Step 2) ===== */
.traveler-types {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 8rpx;
}
.traveler-type-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24rpx 28rpx;
  background: var(--bg-card);
  border-radius: 20rpx;
  border: 1px solid var(--border-light);
}
.tt-left {
  display: flex;
  align-items: center;
  gap: 16rpx;
}
.tt-icon {
  font-size: 44rpx;
}
.tt-info {
  display: flex;
  flex-direction: column;
}
.tt-name {
  font-size: 30rpx;
  font-weight: 600;
  color: var(--text-primary);
}
.tt-age {
  font-size: 22rpx;
  color: var(--text-tertiary);
}
.tt-counter {
  display: flex;
  align-items: center;
  gap: 20rpx;
}
.counter-btn {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
  background: var(--bg-input);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid var(--border-color);
  transition: all 0.2s ease;
  .counter-symbol {
    font-size: 32rpx;
    color: var(--text-primary);
    font-weight: 600;
    line-height: 1;
  }
}
.counter-btn:active {
  background: #FF8C42;
  border-color: #FF8C42;
  .counter-symbol {
    color: #fff;
  }
}
.counter-value {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--text-primary);
  min-width: 40rpx;
  text-align: center;
}

/* Child age groups */
.child-age-groups {
  padding: 8rpx 28rpx 8rpx;
  margin-bottom: 8rpx;
}
.child-age-label {
  font-size: 24rpx;
  color: var(--text-tertiary);
  margin-bottom: 12rpx;
  display: block;
}
.child-age-chips {
  display: flex;
  gap: 12rpx;
  flex-wrap: wrap;
}
.child-age-chip {
  padding: 12rpx 28rpx;
  border-radius: 24rpx;
  background: var(--bg-input);
  font-size: 24rpx;
  color: var(--text-secondary);
  border: 2rpx solid transparent;
  transition: all 0.2s ease;
}
.child-age-chip.selected {
  background: rgba(255, 140, 66, 0.12);
  border-color: #FF8C42;
  color: #FF8C42;
  font-weight: 600;
}

/* Relation tags */
.relation-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  margin-bottom: 24rpx;
}
.relation-tag {
  display: flex;
  align-items: center;
  gap: 8rpx;
  padding: 18rpx 28rpx;
  border-radius: 32rpx;
  background: var(--bg-card);
  border: 2rpx solid var(--border-color);
  transition: all 0.25s ease;
  .relation-icon {
    font-size: 28rpx;
  }
  .relation-label {
    font-size: 26rpx;
    color: var(--text-primary);
    font-weight: 500;
  }
}
.relation-tag.selected {
  background: linear-gradient(135deg, #26A69A, #009688);
  border-color: #26A69A;
  .relation-label {
    color: #fff;
  }
}

/* Traveler summary */
.traveler-summary {
  padding: 24rpx 28rpx;
  background: linear-gradient(135deg, rgba(255, 140, 66, 0.08), rgba(38, 166, 154, 0.08));
  border-radius: 20rpx;
  border: 1px solid rgba(255, 140, 66, 0.15);
}
.summary-text {
  font-size: 28rpx;
  color: var(--text-primary);
  font-weight: 600;
  line-height: 1.5;
}

/* ===== PREFERENCES (Step 3) ===== */
.pref-section {
  margin-bottom: 36rpx;
}
.pref-section-title {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 20rpx;
}

/* Budget cards */
.budget-cards {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}
.budget-card {
  position: relative;
  padding: 24rpx 28rpx;
  background: var(--bg-card);
  border-radius: 20rpx;
  border: 2rpx solid var(--border-color);
  transition: all 0.25s ease;
}
.budget-card.selected {
  border-color: #FF8C42;
  background: rgba(255, 140, 66, 0.05);
}
.budget-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8rpx;
}
.budget-name {
  font-size: 30rpx;
  font-weight: 700;
  color: var(--text-primary);
}
.budget-icon {
  font-size: 36rpx;
}
.budget-range {
  display: block;
  font-size: 26rpx;
  color: #FF8C42;
  font-weight: 600;
  margin-bottom: 4rpx;
}
.budget-desc {
  display: block;
  font-size: 24rpx;
  color: var(--text-tertiary);
}
.budget-check {
  position: absolute;
  top: -8rpx;
  right: -8rpx;
  width: 48rpx;
  height: 48rpx;
  border-radius: 50%;
  background: #FF8C42;
  display: flex;
  align-items: center;
  justify-content: center;
  text {
    color: #fff;
    font-size: 26rpx;
    font-weight: 700;
  }
}

/* Theme grid */
.theme-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16rpx;
}
.theme-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 28rpx 16rpx;
  background: var(--bg-card);
  border-radius: 20rpx;
  border: 2rpx solid var(--border-color);
  transition: all 0.25s ease;
  .theme-icon {
    font-size: 52rpx;
    margin-bottom: 12rpx;
  }
  .theme-name {
    font-size: 26rpx;
    color: var(--text-primary);
    font-weight: 600;
  }
}
.theme-card.selected {
  border-color: #26A69A;
  background: rgba(38, 166, 154, 0.06);
  .theme-name {
    color: #26A69A;
  }
}
.theme-check-mark {
  position: absolute;
  top: 8rpx;
  right: 8rpx;
  width: 40rpx;
  height: 40rpx;
  border-radius: 50%;
  background: #26A69A;
  display: flex;
  align-items: center;
  justify-content: center;
  text {
    color: #fff;
    font-size: 22rpx;
    font-weight: 700;
  }
}

/* Activity categories */
.activity-category {
  margin-bottom: 24rpx;
}
.ac-title {
  display: block;
  font-size: 26rpx;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 14rpx;
}
.ac-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}
.ac-tag {
  padding: 14rpx 22rpx;
  border-radius: 24rpx;
  background: var(--bg-input);
  border: 2rpx solid transparent;
  transition: all 0.2s ease;
  text {
    font-size: 24rpx;
    color: var(--text-secondary);
  }
}
.ac-tag.selected {
  background: rgba(255, 140, 66, 0.1);
  border-color: #FF8C42;
  text {
    color: #FF8C42;
    font-weight: 600;
  }
}

/* Pace cards */
.pace-cards {
  display: flex;
  flex-direction: column;
  gap: 14rpx;
}
.pace-card {
  position: relative;
  display: flex;
  align-items: center;
  padding: 28rpx 28rpx;
  background: var(--bg-card);
  border-radius: 20rpx;
  border: 2rpx solid var(--border-color);
  transition: all 0.25s ease;
  gap: 16rpx;
  .pace-icon {
    font-size: 48rpx;
    flex-shrink: 0;
  }
  .pace-name {
    font-size: 28rpx;
    font-weight: 700;
    color: var(--text-primary);
  }
  .pace-desc {
    font-size: 24rpx;
    color: var(--text-tertiary);
    flex: 1;
    text-align: right;
  }
}
.pace-card.selected {
  border-color: #26A69A;
  background: rgba(38, 166, 154, 0.05);
  .pace-name {
    color: #26A69A;
  }
}
.pace-check {
  position: absolute;
  top: -8rpx;
  left: -8rpx;
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  background: #26A69A;
  display: flex;
  align-items: center;
  justify-content: center;
  text {
    color: #fff;
    font-size: 24rpx;
    font-weight: 700;
  }
}

/* Accommodation */
.accom-section {
}
.accom-label {
  display: block;
  font-size: 26rpx;
  color: var(--text-secondary);
  font-weight: 600;
  margin-bottom: 14rpx;
}
.accom-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}
.accom-chip {
  padding: 16rpx 28rpx;
  border-radius: 28rpx;
  background: var(--bg-input);
  border: 2rpx solid transparent;
  transition: all 0.2s ease;
  text {
    font-size: 26rpx;
    color: var(--text-secondary);
  }
}
.accom-chip.selected {
  background: rgba(255, 140, 66, 0.1);
  border-color: #FF8C42;
  text {
    color: #FF8C42;
    font-weight: 600;
  }
}

/* ===== REVIEW (Step 4) ===== */
.review-card {
  background: var(--bg-card);
  border-radius: 24rpx;
  padding: 28rpx;
  margin-bottom: 28rpx;
  border: 1px solid var(--border-light);
}
.review-section {
  display: flex;
  padding: 16rpx 0;
  border-bottom: 1px solid var(--border-light);
}
.review-section:last-child {
  border-bottom: none;
}
.review-label {
  width: 160rpx;
  font-size: 26rpx;
  color: var(--text-tertiary);
  font-weight: 500;
  flex-shrink: 0;
}
.review-value {
  flex: 1;
  font-size: 26rpx;
  color: var(--text-primary);
  font-weight: 600;
  text-align: right;
}
.free-text-review {
  font-size: 24rpx;
  font-weight: 400;
  color: var(--text-secondary);
  text-align: right;
  line-height: 1.5;
}

/* Generate button */
.generate-btn-wrap {
  display: flex;
  justify-content: center;
  margin-top: 16rpx;
}
.generate-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  width: 80%;
  padding: 28rpx;
  border-radius: 50rpx;
  background: linear-gradient(135deg, #FF8C42, #FF6B35);
  box-shadow: 0 8rpx 30rpx rgba(255, 107, 53, 0.3);
  transition: all 0.3s ease;
  .generate-icon {
    font-size: 36rpx;
  }
  .generate-text {
    font-size: 32rpx;
    color: #fff;
    font-weight: 700;
  }
}
.generate-btn:active {
  transform: scale(0.97);
  box-shadow: 0 4rpx 16rpx rgba(255, 107, 53, 0.25);
}

/* ===== GENERATING STATE ===== */
.generating-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60rpx 32rpx;
}
.gen-animation {
  position: relative;
  width: 180rpx;
  height: 180rpx;
  margin-bottom: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}
.gen-icon {
  font-size: 64rpx;
  position: relative;
  z-index: 2;
}
.gen-particle-ring {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  animation: genRotate 3s linear infinite;
}
.gen-particle {
  position: absolute;
  width: 14rpx;
  height: 14rpx;
  border-radius: 50%;
  background: #FF8C42;
  opacity: 0.6;
}
.gp1 { top: 0; left: 50%; margin-left: -7rpx; }
.gp2 { top: 12%; right: 12%; }
.gp3 { right: 0; top: 50%; margin-top: -7rpx; }
.gp4 { bottom: 12%; right: 12%; }
.gp5 { bottom: 0; left: 50%; margin-left: -7rpx; }
.gp6 { bottom: 12%; left: 12%; }
@keyframes genRotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.gen-slogan {
  font-size: 30rpx;
  color: var(--text-primary);
  font-weight: 600;
  margin-bottom: 12rpx;
  text-align: center;
}
.gen-subtitle {
  font-size: 24rpx;
  color: var(--text-tertiary);
  margin-bottom: 40rpx;
}
.gen-progress-bar {
  width: 100%;
  height: 8rpx;
  background: var(--bg-input);
  border-radius: 4rpx;
  overflow: hidden;
  margin-bottom: 16rpx;
}
.gen-progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #FF8C42, #26A69A);
  border-radius: 4rpx;
  transition: width 0.3s ease;
}
.gen-tip {
  font-size: 22rpx;
  color: var(--text-tertiary);
}

/* Error state */
.gen-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 48rpx 32rpx;
  background: rgba(255, 77, 79, 0.06);
  border-radius: 20rpx;
  margin-top: 24rpx;
  .error-icon {
    font-size: 56rpx;
    margin-bottom: 16rpx;
  }
  .error-text {
    font-size: 26rpx;
    color: #FF4D4F;
    text-align: center;
    margin-bottom: 24rpx;
    line-height: 1.5;
  }
  .retry-btn {
    padding: 18rpx 56rpx;
    border-radius: 32rpx;
    background: linear-gradient(135deg, #FF8C42, #FF6B35);
    text {
      font-size: 28rpx;
      color: #fff;
      font-weight: 600;
    }
  }
}

/* ===== BOTTOM ACTIONS ===== */
.bottom-actions {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 20rpx;
  padding: 20rpx 32rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background: var(--bg-glass-heavy);
  backdrop-filter: var(--blur-lg);
  -webkit-backdrop-filter: var(--blur-lg);
  z-index: 100;
}
.btn-back {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx;
  border-radius: 50rpx;
  background: var(--bg-card);
  border: 2rpx solid var(--border-color);
  text {
    font-size: 30rpx;
    color: var(--text-secondary);
    font-weight: 600;
  }
}
.btn-back:active {
  background: var(--bg-input);
}
.btn-next {
  flex: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 24rpx;
  border-radius: 50rpx;
  background: linear-gradient(135deg, #FF8C42, #FF6B35);
  box-shadow: 0 6rpx 24rpx rgba(255, 107, 53, 0.3);
  text {
    font-size: 30rpx;
    color: #fff;
    font-weight: 700;
  }
}
.btn-next:active {
  opacity: 0.9;
  transform: scale(0.98);
}

/* ===== CUSTOM CALENDAR ===== */
.calendar-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999;
}
.calendar-modal {
  width: 640rpx;
  background: var(--bg-card);
  border-radius: 32rpx;
  padding: 32rpx;
  box-shadow: 0 16rpx 48rpx rgba(0,0,0,0.2);
}
.cal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28rpx;
}
.cal-nav {
  font-size: 40rpx;
  color: var(--text-primary);
  font-weight: 300;
  padding: 8rpx 20rpx;
}
.cal-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--text-primary);
}
.cal-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  margin-bottom: 16rpx;
}
.cal-weekday {
  font-size: 24rpx;
  color: var(--text-tertiary);
  padding: 8rpx 0;
}
.cal-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  gap: 4rpx;
}
.cal-day {
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s ease;
}
.cal-day-text {
  font-size: 28rpx;
  color: var(--text-primary);
  font-weight: 500;
}
.cal-day.today .cal-day-text {
  color: #FF8C42;
  font-weight: 700;
}
.cal-day.selected {
  background: linear-gradient(135deg, #FF8C42, #FF6B35);
}
.cal-day.selected .cal-day-text {
  color: #fff;
  font-weight: 700;
}
.cal-day.inRange {
  background: rgba(255, 140, 66, 0.15);
  border-radius: 0;
}
.cal-day.inRange .cal-day-text {
  color: var(--text-primary);
}
.cal-day.empty { pointer-events: none; }
.cal-day.disabled { opacity: 0.3; pointer-events: none; }
.cal-day:not(.empty):not(.disabled):active {
  transform: scale(0.9);
  background: rgba(255,107,53,0.15);
}
.cal-footer {
  display: flex;
  gap: 20rpx;
  margin-top: 28rpx;
}
.cal-btn {
  flex: 1;
  text-align: center;
  padding: 20rpx;
  border-radius: 24rpx;
  font-size: 28rpx;
  font-weight: 600;
}
.cal-cancel {
  color: var(--text-secondary);
  background: var(--bg-input);
}
.cal-confirm {
  color: #fff;
  background: linear-gradient(135deg, #FF8C42, #FF6B35);
}
.cal-tip {
  display: block;
  text-align: center;
  font-size: 24rpx;
  color: #FF8C42;
  font-weight: 500;
  margin-bottom: 20rpx;
}

/* ===== CUSTOM ALERT ===== */
.alert-modal {
  width: 520rpx;
  background: var(--bg-card);
  border-radius: 32rpx;
  padding: 48rpx 40rpx 32rpx;
  text-align: center;
  box-shadow: 0 16rpx 48rpx rgba(0,0,0,0.2);
}
.alert-icon-wrap {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: rgba(255, 107, 53, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24rpx;
}
.alert-icon {
  font-size: 48rpx;
}
.alert-title {
  font-size: 32rpx;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 16rpx;
  display: block;
}
.alert-desc {
  font-size: 26rpx;
  color: var(--text-tertiary);
  line-height: 1.6;
  margin-bottom: 32rpx;
  display: block;
}
.alert-footer {
  display: flex;
  justify-content: center;
}
.alert-btn {
  padding: 20rpx 64rpx;
  border-radius: 40rpx;
  background: linear-gradient(135deg, #FF8C42, #FF6B35);
  color: #fff;
  font-size: 28rpx;
  font-weight: 600;
}
</style>
