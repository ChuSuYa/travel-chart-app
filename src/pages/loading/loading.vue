<template>
  <view class="page-loading">
    <view class="loading-content">
      <view class="logo-area">
        <image class="loading-logo" src="/static/images/logo.png" mode="aspectFit" />
      </view>
      <view class="loading-animation">
        <view class="particle-ring">
          <view class="particle p1" />
          <view class="particle p2" />
          <view class="particle p3" />
          <view class="particle p4" />
          <view class="particle p5" />
          <view class="particle p6" />
        </view>
        <u-icon name="map" size="48" color="#1A73E8" class="center-icon" />
      </view>
      <text class="loading-slogan">{{ currentSlogan }}</text>
      <text class="loading-subtitle">正在为你智能规划行程...</text>
      <u-line-progress :percentage="progress" activeColor="#1A73E8" height="6" :showText="false" />
      <text class="loading-tip">预计 {{ remainSeconds }} 秒</text>
    </view>
  </view>
</template>

<script>
export default {
  name: 'PageLoading',
  data() {
    return {
      progress: 0,
      sloganIndex: 0,
      slogans: [
        '世界那么大，我们帮你规划...',
        'AI正在分析最佳路线...',
        '正在匹配你的出行偏好...',
        '天气数据加载中...',
        '美食、景点一站式搞定...'
      ],
      timer: null
    }
  },
  computed: {
    currentSlogan() { return this.slogans[this.sloganIndex] },
    remainSeconds() { return Math.max(1, Math.ceil((100 - this.progress) / 20)) }
  },
  mounted() {
    this.timer = setInterval(() => {
      if (this.progress < 90) {
        this.progress += Math.random() * 15 + 2
        if (this.progress > 90) this.progress = 90
      }
    }, 400)
    setInterval(() => {
      this.sloganIndex = (this.sloganIndex + 1) % this.slogans.length
    }, 2000)
  },
  beforeUnmount() {
    if (this.timer) clearInterval(this.timer)
  }
}
</script>

<style lang="scss" scoped>
.page-loading {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
}
.loading-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 500rpx;
}
.logo-area {
  margin-bottom: 60rpx;
}
.loading-logo {
  width: 120rpx;
  height: 120rpx;
}
.loading-animation {
  position: relative;
  width: 160rpx;
  height: 160rpx;
  margin-bottom: 48rpx;
  .center-icon {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }
}
.particle-ring {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  animation: rotate 3s linear infinite;
}
.particle {
  position: absolute;
  width: 12rpx;
  height: 12rpx;
  border-radius: 50%;
  background: #1A73E8;
  opacity: 0.6;
}
.p1 { top: 0; left: 50%; margin-left: -6rpx; }
.p2 { top: 12%; right: 12%; }
.p3 { right: 0; top: 50%; margin-top: -6rpx; }
.p4 { bottom: 12%; right: 12%; }
.p5 { bottom: 0; left: 50%; margin-left: -6rpx; }
.p6 { bottom: 12%; left: 12%; }
@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
.loading-slogan {
  font-size: 28rpx;
  color: var(--text-primary);
  margin-bottom: 12rpx;
}
.loading-subtitle {
  font-size: 24rpx;
  color: var(--text-hint);
  margin-bottom: 48rpx;
}
.loading-tip {
  font-size: 22rpx;
  color: var(--text-hint);
  margin-top: 12rpx;
}
</style>
