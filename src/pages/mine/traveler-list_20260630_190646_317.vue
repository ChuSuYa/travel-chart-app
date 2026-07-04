<template>
  <view class="traveler-list-page" :class="themeClass">
    <!-- 自定义导航栏 -->
    <view class="nav-bar">
      <view class="nav-left" @click="goBack">
        <text class="nav-back">&#8249;</text>
      </view>
      <text class="nav-title">出行人管理</text>
      <view class="nav-right">
        <text class="nav-add" @click="showAddDialog">+</text>
      </view>
    </view>

    <scroll-view class="page-scroll" scroll-y enhanced :show-scrollbar="false">
      <!-- 加载状态 -->
      <view v-if="loading" class="loading-state">
        <text class="loading-text">加载中...</text>
      </view>

      <!-- 出行人列表 -->
      <view v-else-if="travelers.length > 0" class="traveler-list">
        <view
          v-for="traveler in travelers"
          :key="traveler.id"
          class="traveler-card card-glass"
        >
          <view class="traveler-avatar">
            <text class="traveler-initial">{{ traveler.name ? traveler.name.charAt(0) : '?' }}</text>
          </view>
          <view class="traveler-info">
            <text class="traveler-name">{{ traveler.name }}</text>
            <text class="traveler-detail">
              {{ traveler.age }}岁 · {{ typeLabel(traveler.type) }}
              <text v-if="traveler.relationTag"> · {{ traveler.relationTag }}</text>
            </text>
          </view>
          <view class="traveler-action" @click="confirmDelete(traveler)">
            <text class="delete-btn">&#10005;</text>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-else class="empty-state">
        <text class="empty-text">暂无出行人</text>
        <text class="empty-sub">点击右上角添加</text>
      </view>

      <!-- 错误提示 -->
      <view v-if="errorMsg" class="error-msg">{{ errorMsg }}</view>
    </scroll-view>

    <!-- 新增出行人弹窗 -->
    <view v-if="showDialog" class="dialog-overlay" @click="closeDialog">
      <view class="dialog-card card-glass" @click.stop>
        <text class="dialog-title">新增出行人</text>

        <view class="form-item">
          <text class="form-label">姓名</text>
          <input
            class="form-input"
            v-model="form.name"
            placeholder="请输入姓名"
            placeholder-style="color: var(--text-tertiary)"
            maxlength="20"
          />
        </view>

        <view class="form-item">
          <text class="form-label">年龄</text>
          <input
            class="form-input"
            v-model="form.age"
            type="number"
            placeholder="请输入年龄"
            placeholder-style="color: var(--text-tertiary)"
          />
        </view>

        <view class="form-item">
          <text class="form-label">类型</text>
          <view class="type-row">
            <view
              class="type-option"
              :class="{ active: form.type === 'adult' }"
              @click="form.type = 'adult'"
            >
              <text>成人</text>
            </view>
            <view
              class="type-option"
              :class="{ active: form.type === 'child' }"
              @click="form.type = 'child'"
            >
              <text>儿童</text>
            </view>
          </view>
        </view>

        <view class="form-item">
          <text class="form-label">关系标签</text>
          <input
            class="form-input"
            v-model="form.relationTag"
            placeholder="如：本人、配偶、子女"
            placeholder-style="color: var(--text-tertiary)"
            maxlength="10"
          />
        </view>

        <view class="dialog-buttons">
          <button class="dialog-btn cancel-btn" @click="closeDialog">取消</button>
          <button
            class="dialog-btn confirm-btn"
            :disabled="!formValid || submitting"
            :loading="submitting"
            @click="handleAdd"
          >确认</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useThemeStore } from '@/store/theme.js'
import { useUserStore } from '@/store/user.js'

const themeStore = useThemeStore()
const userStore = useUserStore()

const themeClass = computed(() => themeStore.isDark ? 'theme-dark' : 'theme-light')

const travelers = ref([])
const loading = ref(true)
const errorMsg = ref('')
const showDialog = ref(false)
const submitting = ref(false)

const form = ref({
  name: '',
  age: '',
  type: 'adult',
  relationTag: ''
})

const formValid = computed(() => {
  return form.value.name.trim() !== '' && form.value.age !== '' && parseInt(form.value.age) > 0
})

function typeLabel(type) {
  return type === 'child' ? '儿童' : '成人'
}

onMounted(async () => {
  await loadTravelers()
})

async function loadTravelers() {
  loading.value = true
  errorMsg.value = ''
  try {
    await userStore.fetchTravelers()
    travelers.value = userStore.travelers || []
  } catch (e) {
    errorMsg.value = '加载出行人失败'
  } finally {
    loading.value = false
  }
}

function showAddDialog() {
  form.value = { name: '', age: '', type: 'adult', relationTag: '' }
  showDialog.value = true
}

function closeDialog() {
  showDialog.value = false
}

async function handleAdd() {
  if (!formValid.value || submitting.value) return
  submitting.value = true
  errorMsg.value = ''
  try {
    await userStore.addTraveler({
      name: form.value.name.trim(),
      age: parseInt(form.value.age),
      type: form.value.type,
      relationTag: form.value.relationTag.trim() || undefined
    })
    travelers.value = userStore.travelers || []
    showDialog.value = false
    uni.showToast({ title: '添加成功', icon: 'success' })
  } catch (e) {
    errorMsg.value = e.message || '添加失败'
  } finally {
    submitting.value = false
  }
}

function confirmDelete(traveler) {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除出行人「${traveler.name}」吗？`,
    success: async (res) => {
      if (res.confirm) {
        try {
          await userStore.removeTraveler(traveler.id)
          travelers.value = userStore.travelers || []
          uni.showToast({ title: '已删除', icon: 'success' })
        } catch (e) {
          errorMsg.value = e.message || '删除失败'
        }
      }
    }
  })
}

function goBack() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.traveler-list-page {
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
  .nav-back { font-size: 48rpx; color: var(--text-primary); line-height: 1; padding: 8rpx; }
  .nav-add { font-size: 44rpx; color: var(--color-primary); padding: 8rpx; font-weight: 300; }
  .nav-left { width: 60rpx; display: flex; align-items: center; }
  .nav-right { width: 60rpx; text-align: right; display: flex; align-items: center; justify-content: flex-end; }
}

.page-scroll {
  height: calc(100vh - 88px - env(safe-area-inset-top));
}

.loading-state {
  display: flex;
  justify-content: center;
  padding-top: 200rpx;
  .loading-text { font-size: 28rpx; color: var(--text-tertiary); }
}

.traveler-list {
  padding: 24rpx;
}

.traveler-card {
  display: flex;
  align-items: center;
  padding: 24rpx;
  border-radius: 20rpx;
  margin-bottom: 16rpx;
  border: 1px solid var(--border-light);
  backdrop-filter: var(--blur-md);
  -webkit-backdrop-filter: var(--blur-md);

  .traveler-avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    background: var(--btn-gradient);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 20rpx;
    flex-shrink: 0;
    .traveler-initial {
      font-size: 32rpx;
      font-weight: 700;
      color: #fff;
    }
  }

  .traveler-info {
    flex: 1;
    .traveler-name {
      font-size: 30rpx;
      font-weight: 600;
      color: var(--text-primary);
      display: block;
    }
    .traveler-detail {
      font-size: 24rpx;
      color: var(--text-tertiary);
      margin-top: 4rpx;
      display: block;
    }
  }

  .traveler-action {
    padding: 12rpx;
    .delete-btn {
      font-size: 32rpx;
      color: var(--color-danger);
    }
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 200rpx;
  .empty-text {
    font-size: 32rpx;
    color: var(--text-secondary);
    margin-bottom: 12rpx;
  }
  .empty-sub {
    font-size: 24rpx;
    color: var(--text-tertiary);
  }
}

.error-msg {
  margin: 24rpx;
  padding: 16rpx 24rpx;
  background: rgba(255, 77, 79, 0.1);
  border-radius: 12rpx;
  color: var(--color-danger);
  font-size: 24rpx;
}

/* 弹窗样式 */
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.dialog-card {
  width: 600rpx;
  padding: 40rpx 32rpx;
  border-radius: 24rpx;
  background: var(--bg-card);
  border: 1px solid var(--border-light);
  backdrop-filter: var(--blur-lg);
  -webkit-backdrop-filter: var(--blur-lg);

  .dialog-title {
    font-size: 34rpx;
    font-weight: 700;
    color: var(--text-primary);
    display: block;
    text-align: center;
    margin-bottom: 32rpx;
  }
}

.form-item {
  margin-bottom: 24rpx;
  .form-label {
    font-size: 26rpx;
    font-weight: 600;
    color: var(--text-secondary);
    display: block;
    margin-bottom: 10rpx;
  }
  .form-input {
    height: 80rpx;
    background: var(--bg-input);
    border-radius: 12rpx;
    padding: 0 20rpx;
    font-size: 28rpx;
    color: var(--text-primary);
  }
}

.type-row {
  display: flex;
  gap: 16rpx;
  .type-option {
    flex: 1;
    height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 12rpx;
    background: var(--bg-input);
    border: 2rpx solid transparent;
    font-size: 28rpx;
    color: var(--text-secondary);
    transition: all 0.2s ease;
  }
  .type-option.active {
    border-color: var(--color-primary);
    color: var(--color-primary);
    background: var(--bg-glass-heavy);
    font-weight: 600;
  }
}

.dialog-buttons {
  display: flex;
  gap: 16rpx;
  margin-top: 32rpx;
  .dialog-btn {
    flex: 1;
    height: 80rpx;
    border-radius: 50rpx;
    font-size: 28rpx;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    border: none;
    padding: 0;
    line-height: 80rpx;
  }
  .cancel-btn {
    background: var(--bg-input);
    color: var(--text-secondary);
  }
  .confirm-btn {
    background: var(--btn-gradient);
    color: #fff;
    &[disabled] {
      opacity: 0.5;
    }
  }
}
</style>
