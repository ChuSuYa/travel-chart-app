<template>
  <view class="search-page" :class="themeStore.isDark ? 'theme-dark' : 'theme-light'">
    <view class="search-bar">
      <button class="back" @click="goBack">返回</button>
      <input
        v-model="keyword"
        class="search-input"
        placeholder="输入景点或目的地"
        confirm-type="search"
        @confirm="confirmSearch"
      />
      <button class="submit" :disabled="loading || !keyword.trim()" @click="runSearch">搜索</button>
    </view>

    <view class="results">
      <text v-if="isDemo" class="status">试用版 · 可搜青岛、杭州、成都或示例景点</text>
      <text v-if="!submittedKeyword" class="status">输入关键词开始搜索</text>
      <text v-else-if="loading && !results.length" class="status">正在搜索…</text>
      <text v-else-if="!error && !results.length" class="status">没有找到相关地点，试试其他关键词。</text>

      <view v-for="poi in results" :key="poi.id" class="result-card">
        <text class="result-name">{{ poi.name }}</text>
        <text v-if="poi.city" class="result-city">{{ poi.city }}</text>
        <text v-if="poi.description" class="result-description">{{ poi.description }}</text>
        <button v-if="isDemo && poi.id" class="result-plan" @click="addPoi(poi.id)">将{{ poi.name }}加入行程</button>
      </view>

      <view v-if="error" class="status">
        <text>搜索暂不可用，请稍后重试。</text>
        <button class="more" @click="fetchPage">重试</button>
      </view>
      <button v-else-if="hasMore && results.length" class="more" :disabled="loading" @click="fetchPage">
        {{ loading ? '加载中…' : '加载更多' }}
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { demoPreviewCities } from '@/utils/demo-api.js'
import { useThemeStore } from '@/store/theme.js'
import { isDemo, searchAPI } from '@/utils/api.js'

const themeStore = useThemeStore()
const keyword = ref('')
const submittedKeyword = ref('')
const results = ref([])
const loading = ref(false)
const error = ref(false)
const hasMore = ref(false)
const pageSize = 20
let nextPage = 1

onLoad((options) => {
  if (!isDemo || typeof options?.demoCity !== 'string') return
  const city = demoPreviewCities.find(name => options.demoCity === name || options.demoCity === encodeURIComponent(name))
  if (!city) return
  keyword.value = city
  runSearch()
})

function confirmSearch(event) {
  if (typeof event.detail?.value === 'string') keyword.value = event.detail.value
  runSearch()
}

function runSearch() {
  const query = keyword.value.trim()
  if (!query || loading.value) return
  submittedKeyword.value = query
  results.value = []
  hasMore.value = false
  nextPage = 1
  return fetchPage()
}

async function fetchPage() {
  if (loading.value || !submittedKeyword.value) return
  loading.value = true
  error.value = false
  try {
    const { list, total } = await searchAPI.searchPoi({
      keyword: submittedKeyword.value,
      page: nextPage,
      size: pageSize
    })
    if (!Array.isArray(list)) throw new Error('Invalid search response')
    results.value = [...results.value, ...list]
    nextPage += 1
    hasMore.value = list.length > 0 && results.value.length < total
  } catch {
    error.value = true
  } finally {
    loading.value = false
  }
}

function addPoi(poiId) {
  uni.navigateTo({ url: '/pages/create/create?demoPoiId=' + encodeURIComponent(poiId) })
}

function goBack() {
  uni.navigateBack({ fail: () => uni.switchTab({ url: '/pages/discover/discover' }) })
}
</script>

<style lang="scss" scoped>
.search-page {
  min-height: 100vh;
  background: var(--bg-page);
  color: var(--text-primary);
  padding-top: var(--status-bar-height, 0px);
}
.search-bar {
  display: flex;
  align-items: center;
  gap: 12rpx;
  padding: 24rpx;
  background: var(--bg-card-solid);
}
.search-input {
  flex: 1;
  min-width: 0;
  height: 72rpx;
  padding: 0 18rpx;
  border-radius: 14rpx;
  background: var(--bg-input);
  border: 1px solid var(--border-color);
  font-size: 28rpx;
}
.back, .submit, .more {
  margin: 0;
  padding: 0 18rpx;
  font-size: 28rpx;
  line-height: 72rpx;
  background: var(--bg-card-solid);
  color: var(--text-link);
}
.submit[disabled], .more[disabled] { color: var(--text-tertiary); }
.results { padding: 24rpx; }
.status {
  display: block;
  margin: 24rpx 0;
  color: var(--text-secondary);
  font-size: 28rpx;
  text-align: center;
}
.result-card {
  margin-bottom: 16rpx;
  padding: 22rpx;
  border-radius: 16rpx;
  background: var(--bg-card-solid);
}
.result-name, .result-city, .result-description { display: block; }
.result-name { font-size: 30rpx; font-weight: 600; }
.result-city, .result-description { margin-top: 8rpx; font-size: 26rpx; color: var(--text-secondary); }
.more { margin: 16rpx auto 0; }
.result-plan { margin: 12rpx 0 0; padding: 0 16rpx; font-size: 25rpx; line-height: 64rpx; color: var(--text-link); background: var(--bg-input); }
</style>
